// ============================================================
// 制作物のデータ
// 作品を追加するときは、WORKS(ゲーム)か WEBAPPS(Webアプリ)の
// [ ] の中に { ... } を1つ足すだけでOK。
// 上に書いたものから順に表示される(メイン作品を一番上にする)。
// 使わない項目は消してもいい。
// サムネイルは Images フォルダに置く(ファイルがない間は画像なしで表示される)。
//
// featured: true を付けた作品は、自己紹介タブに動画つきで大きく出る(1つだけ)
//
// ポップアップに出す動画と画像(空のままなら何も出ない):
//   video:  YouTube の URL(https://www.youtube.com/watch?v=... や https://youtu.be/...)
//           または Images フォルダに置いた動画ファイル("Images/xxx.mp4"。ファイルがない間は動画欄ごと出ない)
//   images: スクリーンショットなど。["Images/xxx1.png", "Images/xxx2.png"] のように並べる
//           クリックすると大きい画像が別タブで開く
// ============================================================

// ---------- 制作ゲーム ----------
const WORKS = [
  {
    title: "BALLTRAVEL",
    featured: true,   // 自己紹介タブの「いちばん見てほしい作品」に出す(1つだけ)
    thumbnail: "Images/BallTravel.png",
    video: "Images/BallTravel.mp4",
    images: [],
    genre: "3Dボール転がしアクション",
    period: "約4か月(制作中)",
    team: "個人制作",
    tools: ["Unity 6", "C#", "URP", "DOTween", "UniTask"],
    summary: "バスケットボールを転がしてゴールネットを目指す3Dアクション。公園や体育館を、小さなボールの目線で旅する。",
    points: [
      "クリア・ポーズ・リトライを GameManager のイベントにして、ギミックを足しても GameManager を書き換えずに済む構成",
      "ポーズで timeScale を使わず、各オブジェクトが自分で止まって再開する設計",
      "シーンを読み直さず、チェックポイントに触れた瞬間の状態(位置・タイム・体力・アイテム)に戻すリトライ",
      "草や小物をポアソンディスクサンプリングで自然に散らすエディタ拡張を自作",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/fuwaha/BallTravel_Remake" },
      { label: "unityroom(チュートリアルのみ)", url: "https://unityroom.com/games/balltravel" },
    ],
  },
  {
    title: "呪印迷宮",
    thumbnail: "Images/Juin.png",
    video: "Images/Juin.mp4",
    images: [],
    genre: "一人称ホラー",
    period: "約1か月",
    team: "個人制作",
    tools: ["Unity 6", "C#", "URP", "AI Navigation"],
    summary: "毎回ランダムに生成される迷宮で、幽霊から逃げながら5枚の呪印を剥がして脱出する。",
    points: [
      "穴掘り法で迷宮を生成し、約20%で壁を崩してループを作ることで、幽霊から回り込んで逃げられるようにした",
      "幽霊AIは待機/徘徊/追跡の状態で動き、NavMesh と視野角+レイキャストでプレイヤーを見つける",
      "普段は無音で、追われている間だけ BGM とノイズ演出を入れて緊張感にメリハリを出した",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/fuwaha/Horage" },
      { label: "unityroom", url: "https://unityroom.com/games/nekodaisuki-01" },
    ],
  },
  {
    title: "GALAXY WAR",
    thumbnail: "Images/GALAXYWAR_IMAGE.png",
    video: "Images/GALAXYWAR.mp4",
    images: ["Images/GALAXYWAR_IMAGE.png","Images/GALAXYWAR_IMAGE2.png"],
    genre: "見下ろし型2Dシューティング",
    period: "約2か月",
    team: "個人制作",
    tools: ["C++", "DXライブラリ", "Visual Studio"],
    summary: "広いステージを動き回りながら、追いかけてくる敵をマウスで狙って倒すシューティングゲーム。",
    points: [
      "画面ごとに共通の基底クラス Scene を継承させて、新しい画面をクラス1つで追加できる設計",
      "シーンを unique_ptr で管理して、切り替え時に自動で解放(delete 忘れのリークが起きない)",
      "3層の星空の視差スクロールとカメラ追従",
    ],
    links: [
      { label: "GitHub", url: "https://github.com/fuwaha/GALAXY_WAR" },
    ],
  },
];

// ---------- Webアプリ ----------
const WEBAPPS = [
  {
    title: "PassHub",
    thumbnail: "Images/PassHub.png",
    video: "Images/PassHub.mp4",
    images: ["Images/PassHub.png"],
    genre: "SaaSライセンス一元管理Webアプリ(ハッカソン)",
    period: "1週間",
    team: "3人",
    tools: ["HTML", "CSS", "JavaScript", "Supabase"],
    summary: "社内で使っているSaaSのライセンスをまとめて管理できるWebアプリ。",
    points: [
      "Supabase の RLS とトリガーで、権限の改ざんを防止",
      "Shift_JIS の CSV 取り込みと、CSV インジェクション対策",
      "対応が必要なライセンスがひと目でわかるダッシュボード",
    ],
    links: [
      { label: "公開ページ", url: "https://fuwaha.github.io/ITHakkason/" },
    ],
  },
];
