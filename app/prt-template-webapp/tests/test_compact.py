import copy
import json
import unittest
import xml.etree.ElementTree as E
import server
import csv_codec
from prt_nodes import compact_fields,DEFAULT_INCLUDE,layout_text
from test_nodes import model

class CompactTests(unittest.TestCase):
    def fields(self):
        m=model();f=server.xml_fields(server.default_xml())|{'questionvariables':'taD:1;\nX:matrix([1]);\nqtext:%__lang([["ja","行列 {@X@} の問題"],["en","Question {@X@}"]]);','questiontext':'<p>{@qtext@}</p><p>[[ansD]]</p>','template':json.dumps(m)}
        return compact_fields(f)
    def test_generate_and_reopen_source_without_internal_fields(self):
        f=self.fields();m=json.loads(f['template']);self.assertEqual(m['layout'],'compact');self.assertIn('%_validate(',f['questionvariables']);self.assertNotIn('qtext:',f['questionvariables'])
        self.assertEqual(m['settings']['questionMessages']['en'],'Question {@X@}')
        raw=server.edited(server.default_xml(),f);q=server.parse(raw)[1];variables=q.findtext('questionvariables/text')
        self.assertIn('multilang_library.mac',variables);self.assertIn('qtext:%__mcq_lang(',variables);self.assertIn('castext("Question {@X@}")',variables)
        self.assertIn('[[input:ansD]][[validation:ansD]]',q.findtext('questiontext/text'));self.assertTrue(q.findtext('questiontext/text').startswith('<p>[[lang code="ja"]][[/lang]][[lang code="en"]][[/lang]]<br></p>'))
        reopened=compact_fields(server.xml_fields(raw));self.assertNotIn('stack_include(',reopened['questionvariables']);self.assertNotIn('PRT_TEMPLATE_GENERATED',reopened['questionvariables']);self.assertIn('%_chkfunc(',reopened['questionvariables']);self.assertNotIn('[[lang code',reopened['questiontext'])
        self.assertEqual(json.loads(reopened['template']),m)
    def test_bundle_and_split_dedup_and_csv_settings_roundtrip(self):
        f=self.fields();m=json.loads(f['template']);m['settings']['libraryIncludes'].update({x:DEFAULT_INCLUDE+x+'.mac' for x in ['ky_linear_algebra','genmatrix_lib','rref_lib']});m['inputs'][0]['options']='allowempty,hideanswer';f['template']=json.dumps(m)
        q=server.parse(server.edited(server.default_xml(),f))[1];code=q.findtext('questionvariables/text');self.assertEqual(code.count('stack_include('),2);self.assertNotIn('/genmatrix_lib.mac',code);self.assertEqual(q.findtext('input/options'),'allowempty,hideanswer')
        source,back=csv_codec.loads(csv_codec.dumps(server.default_xml(),f));self.assertEqual(json.loads(back['template']),m);self.assertEqual(source,server.default_xml())
    def test_missing_translation_rejects_xml_without_losing_csv(self):
        f=self.fields();m=json.loads(f['template']);m['settings']['languages'].append('fr');f['template']=json.dumps(m)
        source,back=csv_codec.loads(csv_codec.dumps(server.default_xml(),f));self.assertEqual(json.loads(back['template']),m)
        with self.assertRaisesRegex(ValueError,'Missing translation: fr'):server.edited(source,back)
    def test_custom_tests_are_not_silently_rewritten(self):
        f=self.fields();m=json.loads(f['template']);m.pop('layout');m.pop('settings');m['checks'][0]['sans']='CUSTOM';f['template']=json.dumps(m)
        self.assertEqual(compact_fields(f),f)
    def test_short_placeholders_header_and_real_language_content(self):
        m=json.loads(self.fields()['template']);text='<p>[[lang code="ja"]][[/lang]][[lang code="en"]][[/lang]]<br></p>\n<p>[[ansD]]</p>'
        result=layout_text(text,m);self.assertEqual(layout_text(result,m),result);self.assertEqual(result.count('<br></p>'),1)
        body='[[lang code="ja"]]内容[[/lang]] [[ansD]]';self.assertIn('内容',layout_text(body,m))
        with self.assertRaisesRegex(ValueError,'Unknown answer'):layout_text('[[ans9]]',m)
    def test_answer_binding_is_regenerated_and_extra_feedback_code_preserved(self):
        f=self.fields();m=json.loads(f['template'])
        m['settings']['feedbackVariables']='custom:ansD;\n'+m['settings']['feedbackVariables'].replace(
            'chkL:if chkV then %_chkfunc(ansL)\n else makelist(false, %_Num_Nodes+1);',
            '/* retain this note */ if chkV then chkL:%_chkfunc(ansL) else chkL:makelist(false,%_Num_Nodes+1);',
        )
        m['inputs'][0]['name']='ansRenamed'
        m['inputs'].append(dict(m['inputs'][0],name='ansExtra'))
        f['template']=json.dumps(m);f['questiontext']='[[ansRenamed]] [[ansExtra]]'
        q=server.parse(server.edited(server.default_xml(),f))[1]
        feedback=q.findtext('prt/feedbackvariables/text')
        self.assertTrue(feedback.startswith('custom:ansD;\nansL:[ansRenamed, ansExtra];'))
        self.assertEqual(feedback.count('ansL:['),1)
        self.assertIn('chkV:%_validate(ansL);',feedback)
        self.assertIn('chkL:if chkV then %_chkfunc(ansL)',feedback)
        self.assertIn('/* retain this note */ chkL:if',feedback)
        self.assertNotIn('if chkV then chkL:',feedback)


    def test_extra_question_text_variables_roundtrip(self):
        f=self.fields();m=json.loads(f['template'])
        m['settings']['questionTextVariables']=[
            {'name':'labelText','messages':{'ja':'行列 {@X@}','en':'Matrix {@X@}'}},
            {'name':'hintText','messages':{'ja':'ヒント','en':'Hint'}},
        ]
        f['template']=json.dumps(m)
        f['questiontext']+=' {@labelText@} {@hintText@}'
        source,csv_fields=csv_codec.loads(csv_codec.dumps(server.default_xml(),f))
        raw=server.edited(source,csv_fields)
        q=server.parse(raw)[1]
        code=q.findtext('questionvariables/text')
        self.assertEqual(code.count('%__mcq_lang(L,s):='),1)
        self.assertIn('labelText:%__mcq_lang(',code)
        self.assertIn('hintText:%__mcq_lang(',code)
        self.assertIn('castext("Matrix {@X@}")',code)
        self.assertIn('{@labelText@} {@hintText@}',q.findtext('questiontext/text'))
        reopened=compact_fields(server.xml_fields(raw))
        self.assertNotIn('labelText:',reopened['questionvariables'])
        self.assertEqual(json.loads(reopened['template']),m)
        self.assertEqual(server.parse(server.edited(raw,reopened))[1].findtext('questionvariables/text').count('labelText:'),1)

    def test_extra_question_text_variable_validation(self):
        f=self.fields();m=json.loads(f['template'])
        extra={'name':'hint','messages':{'ja':'ヒント'}}
        m['settings']['questionTextVariables']=[extra]
        f['template']=json.dumps(m)
        with self.assertRaisesRegex(ValueError,r'Missing translation: en \(hint\)'):
            server.edited(server.default_xml(),f)
        extra['messages']['en']='Hint'
        for name in ('qtext','ansD','invalid-name','taD'):
            extra['name']=name
            f['template']=json.dumps(m)
            with self.subTest(name=name),self.assertRaisesRegex(ValueError,'variable'):
                server.edited(server.default_xml(),f)

    def test_variable_matrix_layout_adds_sizing_script_once(self):
        f=self.fields();m=json.loads(f['template'])
        m['inputs'][0].update(type='varmatrix',varmatrixHeight='150');f['template']=json.dumps(m)
        source=server.parse(server.default_xml())[0]
        source.find('question/questiontext').set('format','moodle_auto_format')
        raw=server.edited(E.tostring(source),f)
        q=server.parse(raw)[1]
        self.assertEqual(q.find('questiontext').get('format'),'html')
        html=q.findtext('questiontext/text')
        self.assertTrue(html.endswith('<!-- PRT_TEMPLATE_VARMATRIX_HEIGHT_END -->'))
        self.assertIn('textarea.varmatrixinput',html)
        self.assertIn('[["ansD", 150]]',html)
        self.assertIsNone(q.find('input/varmatrixHeight'))
        self.assertEqual(layout_text(html,m),html)
        reopened=compact_fields(server.xml_fields(server.edited(server.default_xml(),f)))
        self.assertNotIn('<script>',reopened['questiontext'])
        self.assertEqual(json.loads(reopened['template'])['inputs'][0]['varmatrixHeight'],'150')
        m['inputs'][0]['type']='matrix'
        self.assertNotIn('<script>',layout_text(html,m))

    def test_stack_detects_selected_languages_in_question_and_feedback(self):
        f=self.fields();m=json.loads(f['template'])
        m['validation']['feedback']="[[lang code='ja']]書式エラー[[/lang]]"
        m['correct']['feedback']='Correct'
        f['template']=json.dumps(m);f['generalfeedback']='General'
        f['questiontext']="<p>[[lang code='ja']]本文[[/lang]]</p>"+f['questiontext']
        q=server.parse(server.edited(server.default_xml(),f))[1]
        validation,correct,checkpoint=q.findall('prt/node')[:3]
        texts=[
            q.findtext('questiontext/text'),q.findtext('generalfeedback/text'),
            validation.findtext('truefeedback/text'),correct.findtext('truefeedback/text'),
            checkpoint.findtext('truefeedback/text'),checkpoint.findtext('falsefeedback/text'),
        ]
        for text in texts:
            with self.subTest(text=text):
                self.assertEqual(text.count('code="en"'),1)
                self.assertEqual(text.count('code="ja"')+text.count("code='ja'"),1)
        self.assertIn('{@%_fmsgVLD@}',texts[2])
        self.assertIn('{@%_fmsgC@}',texts[3])
        self.assertIn("[[lang code='ja']]書式エラー[[/lang]]",q.findtext('questionvariables/text'))
        self.assertIn('{@%_fmsg1T@}',texts[4])
        self.assertEqual(validation.findtext('falsefeedback/text',''),'')
        self.assertEqual(correct.findtext('falsefeedback/text',''),'')
        reopened=compact_fields(server.xml_fields(server.edited(server.default_xml(),f)))
        self.assertEqual(reopened['generalfeedback'],'General')
        self.assertIn("[[lang code='ja']]本文[[/lang]]",reopened['questiontext'])
        self.assertEqual(layout_text(texts[0],m),texts[0])

    def test_fixed_feedback_translates_and_preserves_existing_definitions(self):
        f=self.fields();m=json.loads(f['template'])
        f['questionvariables']+='\n%_fmsgC:%__lang([["ja",castext("正解")],["en",castext("Correct")]]);'
        f=compact_fields(f)
        m=json.loads(f['template'])
        self.assertNotIn('%_fmsgC:',f['questionvariables'])
        self.assertEqual(m['settings']['fixedFeedbackMessages']['correct'],{'ja':'正解','en':'Correct'})
        m['settings']['fixedFeedbackMessages']['validation']={'ja':'列で入力する','en':'Enter a column'}
        f['template']=json.dumps(m)
        source, fields=csv_codec.loads(csv_codec.dumps(server.default_xml(),f))
        raw=server.edited(source,fields)
        q=server.parse(raw)[1]
        code=q.findtext('questionvariables/text')
        self.assertIn('%_fmsgVLD:%__lang([["ja", castext("列で入力する")], ["en", castext("Enter a column")]]);',code)
        self.assertEqual(code.count('%_fmsgC:%__lang('),1)
        self.assertIn('{@%_fmsgVLD@}',q.findtext('prt/node[1]/truefeedback/text'))
        self.assertIn('{@%_fmsgC@}',q.findtext('prt/node[2]/truefeedback/text'))
        self.assertEqual(json.loads(compact_fields(server.xml_fields(raw))['template']),m)

if __name__=='__main__':unittest.main()
