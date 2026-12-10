"""Node-list PRT codec. Imported Maxima and CASText are preserved, never evaluated."""
import json
import re
import xml.etree.ElementTree as E
from decimal import Decimal, InvalidOperation

BEGIN='/* PRT_TEMPLATE_GENERATED_BEGIN */'
END='/* PRT_TEMPLATE_GENERATED_END */'
TEXT_BEGIN='/* PRT_TEMPLATE_TEXT_VARIABLES_BEGIN */'
TEXT_END='/* PRT_TEMPLATE_TEXT_VARIABLES_END */'
MAX_TEXT_VARIABLES=20

def statements(code):
    """Split only at top-level Maxima terminators, preserving strings and comments."""
    start=0;depth=0;quoted=False;comment=0;i=0
    while i<len(code):
        c=code[i];pair=code[i:i+2]
        if comment:
            if pair=='/*':comment+=1;i+=2;continue
            if pair=='*/':comment-=1;i+=2;continue
        elif quoted:
            if c=='\\':i+=2;continue
            if c=='"':quoted=False
        elif pair=='/*':comment=1;i+=2;continue
        elif c=='"':quoted=True
        elif c in '([':depth+=1
        elif c in ')]':depth-=1
        elif c in ';$' and depth==0:
            yield code[start:i+1];start=i+1
        i+=1
    if code[start:]:yield code[start:]

def clean_prefix(s):
    return re.sub(r'/\*[\s\S]*?\*/','',s).strip()

def defined(s):
    m=re.match(r'([%\w]+)\s*(?:\([^;]*?\))?\s*:(?:=)?',clean_prefix(s))
    return m.group(1) if m else None

def split_list(s):
    s=s.strip()
    if not(s.startswith('[') and s.endswith(']')):raise ValueError('Expected a Maxima list')
    # Top-level commas act as statement boundaries for the scanner.
    out=[];start=1;depth=0;quote=False;i=1
    while i<len(s)-1:
        c=s[i]
        if quote:
            if c=='\\':i+=2;continue
            if c=='"':quote=False
        elif c=='"':quote=True
        elif c in '([':depth+=1
        elif c in ')]':depth-=1
        elif c==',' and depth==0:out.append(s[start:i].strip());start=i+1
        i+=1
    if s[start:-1].strip():out.append(s[start:-1].strip())
    return out

def as_string(expr):
    # Decode only Maxima string quoting, without interpreting TeX escapes.
    if not(expr.startswith('"') and expr.endswith('"')):return '{@'+expr+'@}'
    return re.sub(r'\\(.)',r'\1',expr[1:-1])

def feedback_value(expr):
    expr=expr.strip()
    if expr.startswith('%__lang(') and expr.endswith(')'):
        try:
            result={}
            for row in split_list(expr[len('%__lang('):-1]):
                lang,text=split_list(row);result[as_string(lang)]=as_string(text)
            if result and all(re.fullmatch(r'[a-zA-Z][\w-]*',k) for k in result):return result
        except ValueError:pass
    return {'ja':as_string(expr)}

FIXED_FEEDBACK = {'validation': '%_fmsgVLD', 'correct': '%_fmsgC'}


def fixed_feedback_reference(key):
    return '{@' + FIXED_FEEDBACK[key] + '@}'


def fixed_feedback_definition(key, m, selected, defined_names):
    variable = FIXED_FEEDBACK[key]
    settings = m['settings']
    localized = settings.get('fixedFeedbackMessages', {})
    if variable in defined_names:
        if key in localized:
            raise ValueError(f'{variable}: Remove the duplicate definition from question variables / 問題変数の重複定義を削除してください。')
        return None
    legacy = EMPTY_LANGUAGE_BLOCK.sub('', m[key].get('feedback', ''))
    if re.sub(r'\s+', '', legacy) == fixed_feedback_reference(key):
        legacy = ''
    messages = localized.get(key, {lang: legacy for lang in settings['languages']})
    return variable + ':' + msg_expr(selected(messages), fixed_feedback=True) + ';'


def managed_name(name):
    return name in ('%_Num_Nodes','scL','%_fmsgL') or bool(re.fullmatch(r'%_fmsg\d+[TF]?',name or ''))

def import_pattern(q):
    """Recognize the supplied fixed pattern only. Unknown structures remain basic XML."""
    if any(len(c) for inp in q.findall('input') for c in inp):return None
    prts=q.findall('prt')
    if len(prts)!=1:return None
    p=prts[0];nodes=p.findall('node');code=q.findtext('questionvariables/text','')
    values={defined(s):clean_prefix(s).split(':',1)[1].rstrip(';$').strip() for s in statements(code) if defined(s) and ':=' not in clean_prefix(s)}
    try:n=int(values.get('%_Num_Nodes',''))
    except ValueError:return None
    if not 1<=n<=100 or len(nodes)!=n+2:return None
    if [x.findtext('name') for x in nodes]!=[str(i) for i in range(n+2)]:return None
    if nodes[0].findtext('sans')!='chkV' or nodes[0].findtext('tans')!='false' or nodes[1].findtext('sans')!='chkL[1]':return None
    mode='chain' if all(x.findtext('truenextnode')==str(i+3 if i<n-1 else -1) for i,x in enumerate(nodes[2:])) else 'tree'
    for i,x in enumerate(nodes[2:]):
        nxt=str(i+3 if i<n-1 else -1)
        if x.findtext('sans')!=f'chkL[{i+2}]' or x.findtext('tans')!='true' or x.findtext('falsenextnode')!=nxt or x.findtext('truenextnode')!=(nxt if mode=='chain' else '-1'):return None
    if '%_chkfunc' not in code or '%_validate' not in code:return None
    # Do not discard arbitrary custom feedback-variable programs during recognition.
    allowed_defs={'ssc1','scL','ansL','chkV','FeedbackMsg','chkL','sc'}
    for statement in statements(p.findtext('feedbackvariables/text','')):
        compact=re.sub(r'\s+','',clean_prefix(statement))
        if not compact:continue
        name=defined(statement)
        if name in allowed_defs:continue
        if compact.startswith('ifchkVthenchkL:%_chkfunc(ansL)elsechkL:makelist(false,%_Num_Nodes+1)'):continue
        if compact in (
            'fork:1thru%_Num_NodesdoifchkL[k+1]thenFeedbackMsg:sconcat(FeedbackMsg,%_fmsgL[k][1])elseFeedbackMsg:sconcat(FeedbackMsg,%_fmsgL[k][2]);',
            'fork:1thru%_Num_NodesdoifchkL[k+1]thensc:sc+scL[k];',
            'ifchkVthenfork:1thru%_Num_NodesdoifchkL[k+1]thensc:sc+scL[k];'):continue
        return None

    try:weights=split_list(values['scL'])
    except (KeyError,ValueError):return None
    if len(weights)!=n:return None
    model={'version':2,'mode':mode,'inputs':[],'checks':[], 'validationCode':'','checkCode':'', 'validation':{'answertest':'AlgEquiv','sans':'chkV','tans':'false','testoptions':'','feedback':nodes[0].findtext('truefeedback/text','')},'correct':{'answertest':'AlgEquiv','sans':'chkL[1]','tans':'true','testoptions':'','feedback':nodes[1].findtext('truefeedback/text','')}}
    for s in statements(code):
        if defined(s)=='%_validate':model['validationCode']=s.strip()
        if defined(s)=='%_chkfunc':model['checkCode']=s.strip()
    model['answerBinding']=next((s.strip() for s in statements(p.findtext('feedbackvariables/text','')) if defined(s)=='ansL'),'')
    for inp in q.findall('input'):
        model['inputs'].append({c.tag:c.text or '' for c in inp})
    for i,x in enumerate(nodes[2:]):
        model['checks'].append({'id':f'check{i+1}','skills':'','description':x.findtext('description',''), 'weight':weights[i], 'answertest':x.findtext('answertest','AlgEquiv'),'sans':f'chkL[{i+2}]','tans':x.findtext('tans','true'),'testoptions':x.findtext('testoptions',''), 'trueMessages':feedback_value(values.get(f'%_fmsg{i+1}T','""')), 'falseMessages':feedback_value(values.get(f'%_fmsg{i+1}F','""'))})
    # Any recognized template import is explicit in the UI; original XML stays separate.
    return model

def comment_spans(code):
    quoted=False;depth=0;start=0;i=0
    while i<len(code):
        pair=code[i:i+2];c=code[i]
        if depth:
            if pair=='/*':depth+=1;i+=2;continue
            if pair=='*/':
                depth-=1;i+=2
                if not depth:yield start,i
                continue
        elif quoted:
            if c=='\\':i+=2;continue
            if c=='"':quoted=False
        elif c=='"':quoted=True
        elif pair=='/*':start=i;depth=1;i+=2;continue
        i+=1

def base_variables(code,keep_functions=False):
    ranges=[];begins={};ends={END:BEGIN,TEXT_END:TEXT_BEGIN}
    for start,end in comment_spans(code):
        text=code[start:end]
        if text in ends.values():begins[text]=start
        elif text in ends and ends[text] in begins:ranges.append((begins.pop(ends[text]),end))
        elif re.match(r'/\*\s*PRT_TEMPLATE_WEBAPP_V1\s+',text):
            try:
                body=re.sub(r'^/\*\s*PRT_TEMPLATE_WEBAPP_V1\s+','',text)[:-2]
                data=json.loads(body)
                if data.get('schema')=='prt-template-webapp-v1':ranges.append((start,end))
            except (ValueError,AttributeError):pass
    for start,end in sorted(ranges,reverse=True):code=code[:start]+code[end:]
    return ''.join(s for s in statements(code) if not(managed_name(defined(s)) or (not keep_functions and defined(s) in ('%_validate','%_chkfunc')))).rstrip()

def quote(text):return '"'+text.replace('\\','\\\\').replace('"','\\"')+'"'

def msg_expr(messages, *, fixed_feedback=False):
    values = '[' + ', '.join('[' + quote(lang) + ', castext(' + quote(text) + ')]'
                             for lang, text in messages.items()) + ']'
    if fixed_feedback:
        return '%__lang(' + values + ')'
    return '%__mcq_lang(' + values + ', %_STACK_LANG)'


HELPERS='''%__prt_get(L,s):=block([r:"",x],for x in L do if first(x)=s then r:second(x),r);
%__mcq_lang(L,s):=block([r],r:%__prt_get(L,s),if r="" then r:%__prt_get(L,"en"),if r="" and length(L)>0 then r:second(first(L)),r);
'''

def validate(m):
    if m.get('version')!=2 or m.get('mode') not in ('tree','chain'):raise ValueError('Invalid PRT template version/mode')
    if not isinstance(m.get('checks'),list) or not 1<=len(m['checks'])<=100:raise ValueError('Use 1–100 checkpoints / チェック数は1～100です。')
    if not isinstance(m.get('inputs'),list) or not 1<=len(m['inputs'])<=32:raise ValueError('Use 1–32 inputs')
    for key in ('validationCode','checkCode'):
        if not isinstance(m.get(key),str) or not m[key].strip():raise ValueError('Define Validation and check functions / Validation・チェック関数を定義してください。')
    if m.get('layout')=='compact':validate_settings(m)
    names=set()
    for inp in m['inputs']:
        name=inp.get('name','')
        if not re.fullmatch(r'ans[A-Za-z0-9_]+',name) or name in names:raise ValueError('Invalid/duplicate input name')
        names.add(name)
        if not inp.get('type') or not inp.get('tans'):raise ValueError('Input type/model answer required')
        if any(not isinstance(v,str) for v in inp.values()):raise ValueError('Invalid input settings')
    varmatrix_heights(m['inputs'])
    ids=set();total=Decimal(0)
    for row in m['checks']:
        if not isinstance(row.get('id'),str) or not row['id'] or row['id'] in ids:raise ValueError('Duplicate checkpoint ID')
        if m.get('layout')=='compact' and (row['id'] in ('__question__','__validation__','__correct__') or row['id'].startswith('__question__:')):raise ValueError('Reserved checkpoint ID')
        ids.add(row['id'])
        try:w=Decimal(row['weight'])
        except (InvalidOperation,KeyError,TypeError):raise ValueError('Invalid checkpoint weight')
        if not w.is_finite() or not 0<=w<=1:raise ValueError('Weights must be between 0 and 1')
        total+=w
        for key in ('trueMessages','falseMessages'):
            messages=row.get(key)
            if not isinstance(messages,dict) or not messages or any(not isinstance(k,str) or not re.fullmatch(r'[a-zA-Z][\w-]*',k) or not isinstance(v,str) for k,v in messages.items()):raise ValueError('Invalid feedback languages')
    if total>1:raise ValueError('Checkpoint weights exceed 1 / 配点合計が1を超えています。')
    for row in [m['validation'],m['correct']]+m['checks']:
        for key in ('sans','tans','answertest','testoptions'):
            if not isinstance(row.get(key),str) or (key!='testoptions' and not row[key].strip()):raise ValueError('Answer test and expressions required')
        if not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*',row['answertest']):raise ValueError('Invalid answer test name')
    return m

LANGUAGE_OPEN = re.compile(r'\[\[lang\s+code=(["\'])([\w-]+)\1\]\]')
EMPTY_LANGUAGE_BLOCK = re.compile(LANGUAGE_OPEN.pattern + r'\s*\[\[/lang\]\]')
LANGUAGE_PREFIX = r'(?:' + EMPTY_LANGUAGE_BLOCK.pattern + r'\s*)+'
LANGUAGE_HEADER_PARAGRAPH = re.compile(r'^\s*<p>\s*' + LANGUAGE_PREFIX + r'(?:<br\s*/?>\s*)?</p>\s*')
LANGUAGE_HEADER_BARE = re.compile(r'^\s*' + LANGUAGE_PREFIX)


def language_declarations(text, languages):
    present = {match[2] for match in LANGUAGE_OPEN.finditer(text)}
    return ''.join(f'[[lang code="{code}"]][[/lang]]' for code in languages if code not in present)


def declare_feedback_languages(text, languages):
    body = EMPTY_LANGUAGE_BLOCK.sub('', text)
    if not re.sub(r'\[\[feedback:[\w-]+\]\]', '', body).strip():
        return body
    declarations = language_declarations(body, languages)
    return declarations + body


def compile_nodes(m):
    validate(m);root=E.Element('sections')
    def put(p,k,v):E.SubElement(p,k).text=str(v)
    def rich(p,k,v):put(E.SubElement(p,k,{'format':'html'}),'text',v)
    for inp in m['inputs']:
        x=E.SubElement(root,'input')
        defaults=dict(boxsize='4',strictsyntax='1',insertstars='1',syntaxhint='',syntaxattribute='0',forbidwords='',allowwords='',forbidfloat='1',requirelowestterms='0',checkanswertype='0',mustverify='0',showvalidation='0',options='allowempty')
        for k,v in (defaults|inp).items():
            if k == VARMATRIX_HEIGHT:continue
            if not re.fullmatch(r'[A-Za-z][\w]*',k):raise ValueError('Invalid input setting')
            put(x,k,v)
    p=E.SubElement(root,'prt')
    for k,v in dict(name='prt1',value='1',autosimplify='1',feedbackstyle='1').items():put(p,k,v)
    n=len(m['checks'])
    rich(p,'feedbackvariables',feedback_program(m))
    for i,row in enumerate([m['validation'],m['correct']]+m['checks']):
        if m.get('layout')=='compact':
            row=dict(row,answertest='AlgEquiv',sans='chkV' if i==0 else f'chkL[{i}]',tans='false' if i==0 else 'true',testoptions='')
        x=E.SubElement(p,'node');nxt=i+1 if i<n+1 else -1
        config=dict(name=i,description=row.get('description','Validation' if i==0 else 'Correctness' if i==1 else row['id']),answertest=row['answertest'],sans=row['sans'],tans=row['tans'],testoptions=row['testoptions'],quiet='1',truescoremode='=' if i<2 else '+',truescore='1' if i==1 else '0',truepenalty='',truenextnode=nxt if i>=2 and m['mode']=='chain' else -1,trueanswernote=f'prt1-{i}-T',falsescoremode='=' if i<2 else '+',falsescore='sc' if i==1 else '0',falsepenalty='',falsenextnode=nxt,falseanswernote=f'prt1-{i}-F')
        for k,v in config.items():put(x,k,v)
        true_feedback=row.get('feedback','') if i<2 else '{@%_fmsg'+str(i-1)+'T@}'
        false_feedback='' if i<2 else '{@%_fmsg'+str(i-1)+'F@}'
        if m.get('layout')=='compact':
            languages=m['settings']['languages']
            if i<2:
                true_feedback=fixed_feedback_reference(('validation','correct')[i])
            true_feedback=declare_feedback_languages(true_feedback,languages)
            false_feedback=declare_feedback_languages(false_feedback,languages)
        rich(x,'truefeedback',true_feedback)
        rich(x,'falsefeedback',false_feedback)
    root.append(E.Comment('qbank-template:'+json.dumps(m,ensure_ascii=True).replace('--','\\u002d\\u002d')))
    return root

def generated_variables(code,m):
    validate(m)
    if m.get('layout')=='compact':return compact_variables(code,m)
    base=base_variables(code)
    # Keep user MCQ helper when already defined; otherwise use the same interface/fallback.
    helpers='' if '%__mcq_lang(' in base else HELPERS
    lines=[BEGIN,helpers,m['validationCode'],m['checkCode'],f'%_Num_Nodes:{len(m["checks"])};', 'scL:['+', '.join(x['weight'] for x in m['checks'])+'];']
    for i,row in enumerate(m['checks'],1):
        for suffix,key in [('T','trueMessages'),('F','falseMessages')]:lines.append(f'%_fmsg{i}{suffix}:'+msg_expr(row[key])+';')
    lines.append('%_fmsgL:['+', '.join(f'[%_fmsg{i}T,%_fmsg{i}F]' for i in range(1,len(m['checks'])+1))+'];')
    lines.append(END)
    return base+'\n'+'\n'.join(lines)+'\n'

LIBRARY_IDS=('genmatrix_lib','trans_mat','rref_lib','polynomial_disp','texput_W','linalg_misc','ky_linear_algebra','multilang_library')
LINEAR_IDS=set(LIBRARY_IDS[:6])
DEFAULT_INCLUDE='https://yositomi-opu.github.io/stack_questions/'
LANGUAGES=('ja','en','fr','it','de','pt','zh','ko','ru','sv','es')

def include_call(statement):
    match=re.fullmatch(r'stack_include\s*\(\s*"([^"\\\r\n]+)"\s*\)\s*[;$]?',clean_prefix(statement))
    if not match:return None
    from urllib.parse import urlsplit
    url=match.group(1);path=urlsplit(url)
    name=path.path.rsplit('/',1)[-1]
    key=name[:-4] if name.endswith('.mac') else ''
    return (key,url) if key in LIBRARY_IDS and path.scheme in ('http','https') and not path.username and not path.password else None

LEGACY_CHECK_ASSIGNMENT = 'ifchkVthenchkL:%_chkfunc(ansL)elsechkL:makelist(false,%_Num_Nodes+1)'
CHECK_ASSIGNMENT = 'chkL:if chkV then %_chkfunc(ansL)\n else makelist(false, %_Num_Nodes+1);'


def normalize_feedback_program(code):
    parts = []
    for statement in statements(code):
        prefix = re.match(r'(?:\s|/\*[\s\S]*?\*/)*', statement).group()
        expression = re.sub(r'\s+', '', statement[len(prefix):]).rstrip(';$')
        parts.append(prefix + CHECK_ASSIGNMENT if expression == LEGACY_CHECK_ASSIGNMENT else statement)
    return ''.join(parts)


def default_feedback(inputs):
    binding = 'ansL:[' + ', '.join(row['name'] for row in inputs) + '];'
    return '\n'.join([
        binding,
        'chkV:%_validate(ansL);',
        CHECK_ASSIGNMENT,
        'sc:0;',
        'if chkV then',
        ' for k:1 thru %_Num_Nodes do',
        '   if chkL[k+1] then sc:sc+scL[k];',
        '',
    ])

def feedback_program(model):
    generated = default_feedback(model['inputs'])
    if model.get('layout') != 'compact':
        return generated
    # Keep legacy additions in place while regenerating the binding from the inputs.
    old = model['settings'].get('feedbackVariables', '')
    binding = generated.splitlines()[0]
    if not old.strip():
        return generated
    found = False
    parts = []
    for statement in statements(old):
        if defined(statement) == 'ansL':
            if not found:
                prefix = re.match(r'(?:\s|/\*[\s\S]*?\*/)*', statement).group()
                parts.append(prefix + binding)
                found = True
        else:
            parts.append(statement)
    return normalize_feedback_program(('' if found else binding + '\n') + ''.join(parts))


def editor_function_fields(code):
    """Extract canonical definitions for editing while keeping other source intact."""
    bodies = {}
    kept = []
    for statement in statements(code):
        match = re.fullmatch(
            r'((?:\s|/\*[\s\S]*?\*/)*)'
            r'(%_validate|%_chkfunc)\s*\(\s*ansL\s*\)\s*:=([\s\S]*?)[;$]?\s*',
            statement,
        )
        if match:
            prefix, name, body = match.groups()
            bodies[name] = body.strip()
            kept.append(prefix)
        else:
            kept.append(statement)
    return ''.join(kept).rstrip(), bodies


def fixed_pattern(m):
    expected=[('chkV','false'),('chkL[1]','true')]+[(f'chkL[{i+2}]','true') for i in range(len(m['checks']))]
    return all(row.get('answertest')=='AlgEquiv' and (row.get('sans'),row.get('tans'))==pair and not row.get('testoptions') for row,pair in zip([m['validation'],m['correct']]+m['checks'],expected))

def literal_messages(expression):
    expression=expression.strip()
    try:
        if expression.startswith('%__lang(') and expression.endswith(')'):
            args=expression[len('%__lang('):-1]
        elif expression.startswith('%__mcq_lang(') and expression.endswith(')'):
            # Only parse the literal list, leaving language selection to generated code.
            args=split_list('['+expression[len('%__mcq_lang('):-1]+']')[0]
        else:
            return None
        result={}
        for item in split_list(args):
            key,value=split_list(item)
            if value.startswith('castext(') and value.endswith(')'):value=value[8:-1]
            if not(key.startswith('"') and key.endswith('"') and value.startswith('"') and value.endswith('"')):return None
            result[as_string(key)]=as_string(value)
        return result or None
    except (ValueError,IndexError):return None

def migrate_fixed_feedback(code, model):
    """Move previous literal Maxima feedback definitions into language fields."""
    names = {name: key for key, name in FIXED_FEEDBACK.items()}
    settings = model['settings']
    localized = dict(settings.get('fixedFeedbackMessages', {}))
    kept = []
    for statement in statements(code):
        key = names.get(defined(statement))
        if key is not None and key not in localized:
            assignment = clean_prefix(statement).split(':', 1)[1].strip().rstrip(';$').rstrip()
            messages = literal_messages(assignment)
            if not messages:
                literal = re.fullmatch(r'(?:castext\(\s*)?("(?:[^"\\]|\\.)*")(?:\s*\))?', assignment, re.DOTALL)
                if literal:
                    messages = {lang: as_string(literal[1]) for lang in settings['languages']}
            if messages:
                localized[key] = messages
                continue
        kept.append(statement)
    if localized:
        settings['fixedFeedbackMessages'] = localized
    return ''.join(kept).rstrip()


def compact_fields(fields):
    """Migrate only fixed templates; retain unsupported models unchanged."""
    import copy
    fields=copy.deepcopy(fields)
    if 'template' not in fields:return fields
    m=json.loads(fields['template'])
    if m.get('version')!=2 or not fixed_pattern(m):return fields
    if 'generalfeedback' in fields:
        fields['generalfeedback']=EMPTY_LANGUAGE_BLOCK.sub('',fields['generalfeedback'])
    if m.get('layout')=='compact':
        settings=m['settings'];known=dict(settings['libraryIncludes']);known.setdefault('multilang_library',DEFAULT_INCLUDE+'multilang_library.mac')
        base=base_variables(fields.get('questionvariables',''),keep_functions=True)
        base=migrate_fixed_feedback(base,m)
        fields['questiontext']=strip_varmatrix_input_script(strip_language_header(fields.get('questiontext','')))
        fields['questionvariables']=''.join(s for s in statements(base) if not((inc:=include_call(s)) and known.get(inc[0])==inc[1])).lstrip('\n').rstrip()
        fields['template']=json.dumps(m,ensure_ascii=False)
        return fields
    base=base_variables(fields.get('questionvariables',''),keep_functions=True)
    settings={'baseLanguage':'ja','languages':['ja','en'],'libraryIncludes':{},'questionMessages':{},'questionEnabled':False,'questionVariable':'qtext','feedbackVariables':default_feedback(m['inputs'])}
    kept=[]
    for statement in statements(base):
        inc=include_call(statement)
        if inc:settings['libraryIncludes'][inc[0]]=inc[1];continue
        if defined(statement)=='qtext' and ':=' not in clean_prefix(statement):
            expr=clean_prefix(statement).split(':',1)[1].rstrip(';$').strip();messages=literal_messages(expr)
            if messages:settings.update(questionMessages=messages,questionEnabled=True);continue
        kept.append(statement)
    base=''.join(kept).rstrip()
    existing={defined(s) for s in statements(base)}
    for key,name in [('validationCode','%_validate'),('checkCode','%_chkfunc')]:
        if name not in existing:base+='\n'+m[key]
    m['layout']='compact';m['settings']=settings
    for row in m['checks']:
        for code in list(row['trueMessages'])+list(row['falseMessages']):
            if code not in settings['languages']:settings['languages'].append(code)
    if m.get('answerBinding'):settings['feedbackVariables']=settings['feedbackVariables'].replace(settings['feedbackVariables'].split('\n')[0],m['answerBinding'],1)
    settings['libraryIncludes'].setdefault('multilang_library',DEFAULT_INCLUDE+'multilang_library.mac')
    fields['questiontext']=strip_varmatrix_input_script(strip_language_header(fields.get('questiontext','')))
    fields['questionvariables']=migrate_fixed_feedback(base,m).lstrip('\n');fields['template']=json.dumps(m,ensure_ascii=False)
    return fields

def validate_settings(m):
    settings=m['settings'];languages=settings['languages']
    if not isinstance(languages,list) or not languages or len(languages)!=len(set(languages)) or settings.get('baseLanguage') not in languages or any(not isinstance(x,str) or not re.fullmatch(r'[a-zA-Z][\w-]{0,20}',x) for x in languages):raise ValueError('Invalid language selection')
    if not isinstance(settings.get('questionMessages'),dict) or any(not isinstance(k,str) or not isinstance(v,str) for k,v in settings['questionMessages'].items()):raise ValueError('Invalid question messages')
    if not re.fullmatch(r'[A-Za-z][\w]*',settings.get('questionVariable','')):raise ValueError('Invalid question text variable')
    extra = settings.get('questionTextVariables', [])
    if not isinstance(extra, list) or len(extra)>MAX_TEXT_VARIABLES:
        raise ValueError('Use up to 20 additional question-text variables / 追加の問題文用変数は20件までです。')
    reserved = {'qtext', settings['questionVariable'], 'ansL', 'chkV', 'chkL', 'sc', 'scL',
                'true', 'false', 'if', 'then', 'else', 'for', 'while', 'do', 'and', 'or', 'not',
                'in', 'from', 'thru', 'step', 'unless', 'next', 'noun', 'verb', 'inf', 'minf',
                'infinity', 'und', 'ind', 'all', 'none', 'EMPTYANSWER', 'castext', 'stack_include'}
    reserved.update(row['name'] for row in m['inputs'])
    for row in extra:
        name = row.get('name') if isinstance(row, dict) else None
        if not isinstance(name, str) or not re.fullmatch(r'[A-Za-z][A-Za-z0-9_]*', name) or name in reserved:
            raise ValueError(f'Invalid or duplicate question-text variable: {name} / 問題文用変数の名前が無効か重複しています。')
        reserved.add(name)
        messages = row.get('messages')
        if not isinstance(messages, dict) or any(not isinstance(value, str) for value in messages.values()):
            raise ValueError('Invalid question-text translations')
    localized = settings.get('fixedFeedbackMessages', {})
    if not isinstance(localized, dict) or any(
        key not in FIXED_FEEDBACK or not isinstance(messages, dict) or
        any(not isinstance(value, str) for value in messages.values())
        for key, messages in localized.items()
    ):
        raise ValueError('Invalid Validation or correct-answer feedback translations')
    if not isinstance(settings.get('feedbackVariables'),str):raise ValueError('Invalid feedback variables')
    includes=settings.get('libraryIncludes')
    if not isinstance(includes,dict) or any(not isinstance(url,str) or include_call('stack_include('+quote(url)+');')!=(key,url) for key,url in includes.items()):raise ValueError('Invalid include selection')

def compact_source(code,settings):
    base=base_variables(code,keep_functions=True)
    includes=dict(settings['libraryIncludes']);includes.setdefault('multilang_library',DEFAULT_INCLUDE+'multilang_library.mac')
    if 'ky_linear_algebra' in includes:
        for key in LINEAR_IDS:includes.pop(key,None)
    # Explicit source includes retain their original positions; add only missing ones.
    manual={inc[0] for statement in statements(base) if (inc:=include_call(statement))}
    prefix='\n'.join('stack_include('+quote(url)+');' for key,url in includes.items() if key not in manual)
    return prefix,base


def selected_messages(settings, messages, label=''):
    source = messages.get(settings['baseLanguage'], '')
    for lang in settings['languages']:
        if source.strip() and not messages.get(lang, '').strip():
            detail = f'{lang} ({label})' if label else lang
            raise ValueError(f'Missing translation: {detail} / 翻訳が未入力です: {detail}')
    return {lang: messages.get(lang, '') for lang in settings['languages']}


def question_text_variables(base, settings):
    """Build definitions that also survive regeneration by an older question bank."""
    rows = settings.get('questionTextVariables', [])
    if not rows:
        return ''
    defined_names = {defined(statement) for statement in statements(base)}
    lines = [TEXT_BEGIN]
    if '%__mcq_lang' not in defined_names:
        lines.append(HELPERS.rstrip())
    for row in rows:
        name = row['name']
        if name in defined_names:
            raise ValueError(f'Question-text variable already defined in Maxima: {name} / 問題変数に同じ名前の定義があります。')
        lines.append(f"{name}:{msg_expr(selected_messages(settings, row['messages'], name))};")
    return '\n'.join([*lines, TEXT_END])


def compact_variables(code,m):
    settings=m['settings'];validate_settings(m)
    prefix,base=compact_source(code,settings)
    functions={defined(s) for s in statements(base)}
    for name in ('%_validate','%_chkfunc'):
        if name not in functions:raise ValueError('Define '+name+' / '+name+'を定義してください。')
    extra = question_text_variables(base, settings)
    helpers='' if '%__mcq_lang' in functions or extra else HELPERS
    lines=[BEGIN,helpers,f'%_Num_Nodes:{len(m["checks"])};', 'scL:['+', '.join(x['weight'] for x in m['checks'])+'];']
    if settings.get('questionEnabled'):
        variable=settings['questionVariable']
        # A new explicit question-text edit replaces only its previous named definition.
        base=''.join(s for s in statements(base) if defined(s)!=variable).rstrip()
        lines.append(variable+':'+msg_expr(selected_messages(settings,settings['questionMessages']))+';')
    for key,variable in FIXED_FEEDBACK.items():
        definition = fixed_feedback_definition(key,m,lambda messages: selected_messages(settings,messages,variable),functions)
        if definition:
            lines.append(definition)
    for i,row in enumerate(m['checks'],1):
        for suffix,key in [('T','trueMessages'),('F','falseMessages')]:lines.append(f'%_fmsg{i}{suffix}:'+msg_expr(selected_messages(settings,row[key]))+';')
    lines.append('%_fmsgL:['+', '.join(f'[%_fmsg{i}T,%_fmsg{i}F]' for i in range(1,len(m['checks'])+1))+'];');lines.append(END)
    return (prefix+'\n' if prefix else '')+base+'\n'+(extra+'\n' if extra else '')+'\n'.join(lines)+'\n'

LEGACY_VARMATRIX_INPUT_SCRIPT = """<script>
(function () {
  var script = document.currentScript;
  var question = script.closest('.que') || script.parentElement;
  question.querySelectorAll('textarea.varmatrixinput, textarea#mytextarea').forEach(function (input) {
    input.style.minHeight = '120px';
    input.style.fontFamily = '"MigMix 1M", monospace';
  });
}());
</script>"""


DEFAULT_VARMATRIX_HEIGHT = '120'
VARMATRIX_HEIGHT = 'varmatrixHeight'
VARMATRIX_SCRIPT_BEGIN = '<!-- PRT_TEMPLATE_VARMATRIX_HEIGHT_BEGIN -->'
VARMATRIX_SCRIPT_END = '<!-- PRT_TEMPLATE_VARMATRIX_HEIGHT_END -->'
VARMATRIX_SCRIPT_PATTERN = re.compile(
    r'\n?' + re.escape(VARMATRIX_SCRIPT_BEGIN) + r'[\s\S]*?' + re.escape(VARMATRIX_SCRIPT_END)
)


def varmatrix_heights(inputs):
    heights = {}
    for inp in inputs:
        if inp.get('type') != 'varmatrix':
            continue
        value = inp.get(VARMATRIX_HEIGHT, DEFAULT_VARMATRIX_HEIGHT)
        if not isinstance(value, str) or not re.fullmatch(r'[1-9][0-9]{0,3}', value):
            raise ValueError(f'{inp["name"]}: Enter a whole-number height from 1 to 9999 px / 高さは1～9999 pxの整数で入力してください。')
        heights[inp['name']] = int(value)
    return heights


def strip_varmatrix_input_script(text):
    text = VARMATRIX_SCRIPT_PATTERN.sub('', text)
    return text.replace('\n' + LEGACY_VARMATRIX_INPUT_SCRIPT, '').replace(LEGACY_VARMATRIX_INPUT_SCRIPT, '')


def layout_input_size(text, inputs):
    text = strip_varmatrix_input_script(text)
    heights = varmatrix_heights(inputs)
    if not heights:
        return text
    # Longest first so an answer name ending in another name uses its own height.
    ordered = sorted(heights.items(), key=lambda item: len(item[0]), reverse=True)
    script = """<script>
(function () {
  var script = document.currentScript;
  var question = script.closest('.que') || script.parentElement;
  var heights = HEIGHTS;
  question.querySelectorAll('textarea.varmatrixinput, textarea#mytextarea').forEach(function (input) {
    var setting = heights.find(function (entry) {
      return input.name === entry[0] || input.name.endsWith('_' + entry[0]);
    });
    input.style.minHeight = (setting ? setting[1] : DEFAULT_HEIGHT) + 'px';
    input.style.fontFamily = '"MigMix 1M", monospace';
  });
}());
</script>"""
    script = script.replace('HEIGHTS', json.dumps(ordered)).replace('DEFAULT_HEIGHT', DEFAULT_VARMATRIX_HEIGHT)
    return '\n'.join([text, VARMATRIX_SCRIPT_BEGIN, script, VARMATRIX_SCRIPT_END])

def layout_text(text,m):
    settings=m['settings'];names={x['name'] for x in m['inputs']}
    def expand(match):
        name=match.group(1)
        if name not in names:raise ValueError('Unknown answer placeholder: '+name)
        return '[[input:'+name+']][[validation:'+name+']]'
    text=re.sub(r'\[\[(ans[A-Za-z0-9_]+)\]\]',expand,text)
    # Strip only a previous empty language header, never real language content.
    text=strip_language_header(text)
    declarations=language_declarations(text,settings['languages'])
    header='<p>'+declarations+'<br></p>\n' if declarations else ''
    return layout_input_size(header+text,m['inputs'])


def strip_language_header(text):
    # Only consume the HTML wrapper when it belongs to a declaration-only paragraph.
    text,removed=LANGUAGE_HEADER_PARAGRAPH.subn('',text,count=1)
    return text if removed else LANGUAGE_HEADER_BARE.sub('',text,count=1)
