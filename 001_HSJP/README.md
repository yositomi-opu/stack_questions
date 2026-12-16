# 高校数学の概念理解を問うMCQ（50題）

各CSVを [MCQ作問アプリ](../app/mcq-webapp/README.md) のCSVメニューから開けます。日本語の単一選択形式で、各問に正解1つ、誤答3つと、それぞれの解説があります。
問題に答えたあと、選んだ理由や誤答が成立する条件を説明する活動にも使えます。

出題範囲は文部科学省の解説、設問形式はMazurのConcepTestsを参考にしました。問題文、選択肢、解説はOpenAI Codex（GPT-6）が2026-12-16に独自作成しました。各CSVの「参考情報」欄に参照箇所と作問情報があります。

- [文部科学省『高等学校学習指導要領（平成30年告示）解説 数学編 理数編』](https://www.mext.go.jp/content/20260115-mxt_kyoiku02-100002620_04.pdf)
- [Eric Mazur, Peer Instruction: A User’s Manual, 1st ed., Pearson, ©1997](https://www.pearson.com/en-us/subject-catalog/p/peer-instruction-a-user-s-manual/P200000006892?view=educator)

## 数学Ⅰ（9題）

- HSJP001 [平方根と絶対値](HSJP001.SquareRoot-rb.csv)
- HSJP002 [必要条件と十分条件](HSJP002.Implication-rb.csv)
- HSJP003 [不等式と負の数](HSJP003.InequalitySign-rb.csv)
- HSJP004 [定義域と最小値](HSJP004.RestrictedMinimum-rb.csv)
- HSJP005 [重解と接点](HSJP005.DoubleRoot-rb.csv)
- HSJP006 [鈍角の余弦](HSJP006.ObtuseCosine-rb.csv)
- HSJP007 [正弦から分かること](HSJP007.SineAmbiguity-rb.csv)
- HSJP008 [データの平行移動](HSJP008.ShiftData-rb.csv)
- HSJP009 [相関と因果](HSJP009.Correlation-rb.csv)

## 数学Ⅱ（9題）

- HSJP010 [恒等式と方程式](HSJP010.Identity-rb.csv)
- HSJP011 [二乗と同値変形](HSJP011.SquareBothSides-rb.csv)
- HSJP012 [余りと関数値](HSJP012.Remainder-rb.csv)
- HSJP013 [円と直線の接触](HSJP013.CircleTangent-rb.csv)
- HSJP014 [基本周期](HSJP014.Period-rb.csv)
- HSJP015 [対数目盛](HSJP015.LogScale-rb.csv)
- HSJP016 [減少する指数関数](HSJP016.ExponentialDecay-rb.csv)
- HSJP017 [停留点と極値](HSJP017.Stationary-rb.csv)
- HSJP018 [定積分と面積](HSJP018.SignedArea-rb.csv)

## 数学Ⅲ（7題）

- HSJP019 [有界性と収束](HSJP019.SequenceOscillation-rb.csv)
- HSJP020 [級数と一般項](HSJP020.InfiniteSeries-rb.csv)
- HSJP021 [関数値と極限](HSJP021.RemovableHole-rb.csv)
- HSJP022 [連続性と微分可能性](HSJP022.Corner-rb.csv)
- HSJP023 [合成関数の変化率](HSJP023.ChainRule-rb.csv)
- HSJP024 [累積関数の増減](HSJP024.Accumulation-rb.csv)
- HSJP025 [回転体の断面](HSJP025.DiskVolume-rb.csv)

## 数学A（8題）

- HSJP026 [並びと選び方](HSJP026.OrderMatters-rb.csv)
- HSJP027 [少なくとも一度](HSJP027.AtLeastOne-rb.csv)
- HSJP028 [条件付き確率の分母](HSJP028.Conditional-rb.csv)
- HSJP029 [排反と独立](HSJP029.Exclusive-rb.csv)
- HSJP030 [期待値と公平性](HSJP030.FairGame-rb.csv)
- HSJP031 [重心と中線](HSJP031.Centroid-rb.csv)
- HSJP032 [円周角が等しい条件](HSJP032.InscribedAngle-rb.csv)
- HSJP033 [互除法の考え方](HSJP033.Euclid-rb.csv)

## 数学B（8題）

- HSJP034 [等差数列の漸化式](HSJP034.ArithmeticRecursive-rb.csv)
- HSJP035 [等比数列と増加量](HSJP035.GeometricGrowth-rb.csv)
- HSJP036 [部分和と一般項](HSJP036.PartialSum-rb.csv)
- HSJP037 [帰納法の出発点](HSJP037.Induction-rb.csv)
- HSJP038 [標本平均のばらつき](HSJP038.SampleSpread-rb.csv)
- HSJP039 [信頼区間の95パーセント](HSJP039.Confidence-rb.csv)
- HSJP040 [有意確率の解釈](HSJP040.PValue-rb.csv)
- HSJP041 [複利と元金](HSJP041.Compounding-rb.csv)

## 数学C（9題）

- HSJP042 [内積が0である意味](HSJP042.DotProduct-rb.csv)
- HSJP043 [直線のパラメータ](HSJP043.Direction-rb.csv)
- HSJP044 [内分点の重み](HSJP044.InternalDivision-rb.csv)
- HSJP045 [空間のねじれの位置](HSJP045.SpaceLines-rb.csv)
- HSJP046 [楕円の焦点](HSJP046.EllipseFocus-rb.csv)
- HSJP047 [複素数の回転](HSJP047.ComplexRotation-rb.csv)
- HSJP048 [絶対値と距離](HSJP048.ComplexDistance-rb.csv)
- HSJP049 [媒介変数の範囲](HSJP049.ParametricCircle-rb.csv)
- HSJP050 [グラフによる関係の表現](HSJP050.Network-rb.csv)
