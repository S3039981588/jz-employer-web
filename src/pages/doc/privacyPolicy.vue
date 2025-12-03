<template>
  <div class="privacy-policy-container">
    <div class="content">
      <h3 class="title">
        <b>{{ platformConfig.platformName }}隐私协议</b>
      </h3>
      
      <div class="date-info">
        <h5><b>更新日期：{{ platformConfig.privacyUpdateDate }}</b></h5>
        <h5><b>生效日期：{{ platformConfig.privacyEffectiveDate }}</b></h5>
      </div>

      <section class="section">
        <p>
          <b>欢迎您使用"{{ platformConfig.platformName }}"平台，"{{ platformConfig.platformName }}"（以下简称"平台"）由{{ platformConfig.companyName }}（以下简称"我们"）开发及管理，我们对每一位用户的隐私权都采取高度尊重且保护的态度，我们及关联公司就向您提供的服务设立隐私权政策，以保障您的隐私信息不被恶意泄露。本政策适用于我们提供的所有服务，但不适用于其它第三方向您提供的服务，也不适用在我们平台中另行独立设置隐私权政策的服务。如平台上的商户向您提供服务，您向商户提供的个人信息不适用本政策。如您对本隐私权政策有任何异议或意见，您均可与我们联系。</b>
        </p>
        <p>
          <b>您在使用我们的服务时，我们可能会收集和使用您的相关信息。我们希望通过本政策向您说明，我们如何取得、使用、分享、保存和管理这些信息。请在使用我们的各项服务前，仔细阅读并充分理解本政策（尤其是加粗提示的内容），并在需要时按照本政策的指引作出适当的选择。如果您不同意本政策的内容，您应立即停止使用我们的服务。我们希望您可以根据自己的理解做出合适的选择。此外，当我们将您的个人信息用于本《隐私政策》未涵盖的用途时，我们会事先征求您的同意。</b>
        </p>
      </section>

      <section class="section">
        <h4><b>第一条 定义</b></h4>
        <p>1.1 {{ platformConfig.platformName }}平台：指"{{ platformConfig.platformName }}"手机端APP。（以下简称"平台"）。</p>
        <p>1.2 平台提供方：指{{ platformConfig.companyName }}。</p>
        <p>1.3 平台规则：所有在{{ platformConfig.platformName }}平台内已发布的及后续发布的全部规则、公告、解释等内容。</p>
      </section>

      <section class="section">
        <h4><b>第二条 我们如何收集您的个人信息</b></h4>
        <p>2.1 个人信息是指以电子或者其他方式记录的能够单独或者与其他信息结合识别特定自然人身份或者反映特定自然人活动情况的各种信息， 我们可能收集的个人信息包括您的姓名、性别、出生日期、职业，所有信息均会进行加密传输，保障信息安全，以下为个人信息收集说明。</p>
        
        <div class="table-section">
          <p class="table-title">个人信息收集清单</p>
          <table class="info-table">
            <thead>
              <tr>
                <th>信息种类</th>
                <th>收取方式</th>
                <th>使用目的</th>
                <th>使用场景</th>
                <th>适用平台</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>手机号、验证码、密码</td>
                <td>1. 用户填写<br>2. 一键登录自动获取手机号</td>
                <td>用于完成app注册和登录</td>
                <td>进入注册和登录页面</td>
                <td>安卓</td>
              </tr>
              <tr>
                <td>位置</td>
                <td>定位获取</td>
                <td>根据用户位置推荐周边的岗位</td>
                <td>进入切换城市页面手动获取</td>
                <td>安卓</td>
              </tr>
              <tr>
                <td>设备信息（IMEI、oaid、android id、硬件型号）</td>
                <td>系统获取、移动安全联盟sdk获取</td>
                <td>安全保障、推荐信息、监测归因、数据统计</td>
                <td>同意隐私政策后、使用过程中</td>
                <td>安卓</td>
              </tr>
              <tr>
                <td>照片和视频</td>
                <td>获取文件和相机权限后用户从相册和文件中自主选择</td>
                <td>投诉反馈信息完善</td>
                <td>投诉反馈、聊天页面</td>
                <td>安卓</td>
              </tr>
              <tr>
                <td>用户信息（头像、姓名、性别、年龄、生日、学历）</td>
                <td>用户自主输入</td>
                <td>完善用户信息、推荐匹配岗位</td>
                <td>报名、完善简历</td>
                <td>安卓</td>
              </tr>
              <tr>
                <td>交互信息</td>
                <td>用户发送聊天内容后保存的历史记录</td>
                <td>方便用户获取历史聊天记录，完善投诉反馈信息</td>
                <td>聊天页面、客服页面</td>
                <td>安卓</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p><b>为使用平台服务，您首先需要注册并提供相关信息，如果您是兼职自然人，当您使用我们产品时，可以根据您的意愿，提供下述信息之一或者全部：姓名、电子邮箱地址、创建的用户名和密码、性别、学校、头像、联系方式、个人档案。如果您是商户，您需提供您的名称、电子邮箱地址、创建的账户名和密码、营业执照、联系方式、相关资质许可文件以便我们进行核验，同时我们将建立商户信息登记档案，并定期核验更新。如果您授权使用第三方账号登陆，我们会从第三方获取您共享的账号信息，并将您的第三方账户与学姐兼职账户进行绑定。如您拒绝提供相应信息，您将无法正常使用我们的服务；</b></p>

        <p><b>您注册成为用户后，如果您是兼职人员，我们将根据您的提供的信息，向您展示招聘企业、企业活动，并由您自行判定是否最终达成兼职活动。如果您是商户，您有权在我们的平台发布相应的兼职招聘信息，并推送给兼职人员 ，但您发布的信息需要符合我们的形式标准，否则我们有权修改非实质性招聘信息（实质性信息包括：工作时间、工作报酬、工作地点、对兼职人员的特别限制条件）。</b></p>

        <p><b>2.2 为了向您提供我们产品/服务的拓展功能，您可以选择授权我们收集、使用信息的情形，如您拒绝提供前述信息，您将无法正常使用相关附加功能或无法实现我们拟达到的功能效果，但并不会影响您正常使用我们产品/服务的基本功能。以下为具体场景：</b></p>

        <div class="subsection">
          <p class="subsection-title">2.2.1 手机号码验证注册/登录</p>
          <p>当您使用手机号码验证注册/登录功能时，您需要至少向我们提供以下信息：</p>
          <p>1）手机号码；</p>
          <p>用于注册账号，我们将通过向该手机号发送短信验证码的方式来验证您的身份是否有效；此类信息属于该功能的必须信息，若您不提供，您将无法完成注册/登录，但不影响您使用浏览、搜索功能。此外，您还可以根据自身需要在后续完善账号信息，如绑定微信账号。此类个人信息（如微信账号信息)属于该功能的非必须信息，如您不使用微信账号绑定功能，不影响使用注册登录功能以及APP后续的其他功能</p>
          
          <p class="subsection-title">2.2.2 一键登录：</p>
          <p>当您使用一键登录功能时，我们集成的第三方一键登录SDK会收集您的以下信息：</p>
          <p>1）手机号码；</p>
          <p>2）个人设备信息：包括<b>android_id、OAID、设备生产商、设备型号、操作系统类型、操作系统版本、运营商类型、网络类型、SIM数量、屏幕尺寸、屏幕分辨率信息、蓝牙信息</b>；</p>
          <p>3）网络信息：包括<b>IP地址、网络状态</b>；</p>
          <p>同时运营商服务会将您的手机号码共享给我们，用于APP账户信息。上述信息是功能的必须信息，如果您不能或者拒绝提供，将无法使用一键登录功能，但不影响您使用浏览、搜索功能。具体收集使用必须信息的目的，参看下方使用的第三方SDK说明。</p>
          
          <p>一键登录功能需要使用的SDK包括：<b>【腾讯云一键登录】、【一键登录-中国移动】、【一键登录-中国联通】、【一键登录-中国电信】</b>。SDK收集使用必须信息的目的如下：</p>
          <p>1）使用<b>sim</b>卡数量识别<b>sim</b>卡状态，以确定其可用性；</p>
          <p>2）使用您的<b>网络类型、IP地址、网络状态、运营商类型、本机号码</b>用于一键获取您的手机号码；</p>
          <p>3）使用<b>android_id、OAID、设备生产商、设备型号、操作系统类型、操作系统版本</b>用于业务风控；</p>
          <p>4）使用您的<b>屏幕尺寸</b>和<b>屏幕分辨率信息</b>用于一键登录页面适配；</p>
        </div>

        <div class="subsection">
          <p class="subsection-title">2.2.3 账号信息完善：</p>
          <p>您可以通过<b>【APP-我的-昵称-修改个人信息】</b>，根据您的意愿，自主填写以下信息：</p>
          <p>1）<b>头像、姓名、性别、生日、职业；</b></p>
          <p>此类信息属于APP的非必须信息，如您未填写，不影响您使用我们产品或服务，但是会影响您进一步使用我们平台的产品和服务，特别是使用报名功能。</p>
          <p>2）<b>调用的敏感权限</b></p>
          <p>当您选择照片、图像上传为头像时，需要获取您设备的存储权限/相册权限；在您选择拍摄图像作为头像时，需要获取您设备的摄像头/相机权限；若您拒绝相关系统权限，您可能无法选择或使用头像，但不影响您使用我们产品与/或服务的其他功能。</p>
          
          <p class="subsection-title">2.2.4 您使用APP进行报名岗位时，您可以完善您的简历，用于向商家展示您的个人信息，解释，我们会收集和使用您如下个人信息：</p>
          <p>1）<b>个人敏感信息（包括未成年人年龄）。</b></p>
          <p>此类个人敏感信息包括您的姓名和手机号，我们将会在您进行报名动作后，将您的个人敏感信息给到您所报名的商家处，对方可以查询到您的姓名和手机号，此类信息属于人力资源的简历信息，是必要信息，若您未提供，并不影响您浏览本app或使用其他服务。</p>
          <p>2）岗位收藏</p>
          <p>您浏览过程中，您可以选择对感兴趣的岗位添加至收藏，同时您可以在收藏中查看或管理您的岗位。我们会收集您的添加收藏记录，此类信息属于该功能的必须信息，若您不提供，您将无法完成收藏功能。</p>
          <p>3）报名与管理</p>
          <p>您在我们的服务中报名岗位时，我们会通过系统为您生成购报名岗位的订单。在下单过程中，您需至少<b>提供您的姓名、联系电话以及参加工作时间（如有）</b>等个人信息。您可以通过<b>【APP-我的-报名记录】</b>查看和管理您的报名信息。为了帮助您顺利完成报名、保障您的安全、查询报名信息、提供客服与售后服务，我们会收集您如下报名信息：包括岗位信息、订单创建时间、岗位金额等。</p>
          <p>4）在线沟通</p>
          <p>当您使用与商家进行线上沟通时，可根据自身意向，向对方发送您的联系方式或发送简历。当您选择使用相册/拍摄功能前，需要开启您的存储权限/相机权限。</p>
          
          <p class="subsection-title">2.2.5 客服与售后服务</p>
          <p>当您与我们联系或提出争议纠纷处理申请时，为了保障您的账户及系统安全，我们需要您提供您的以下信息：</p>
          <p>1）<b>账号信息；</b></p>
          <p>以核验您的用户身份。此类信息属于该功能的必须信息，若您不提供，您将无法使用客服功能。</p>
          <p>当您需要我们提供与您报名相关的客户服务时，我们会使用您的订单信息，以便给予您适当的帮助和处理。此类信息属于客服功能的非必须信息，若您不提供，我们将无法提供订单相关的客户服务，但不影响使用客服其他功能。</p>
          <p>为便于与您联系、尽快帮助您解决问题或记录相关问题的处理方案及结果，我们可能还会收集您的<b>联系方式（您与我们联系时使用的电话号码/电子邮箱或您向我们主动提供的其他联系方式）和您与我们的沟通信息（包括文字/图片/音视频/通话记录形式）</b>相关联的其他必须信息。此类信息属于客服功能的非必须信息,若您不提供，我们将无法尽快帮助您解决问题并联系到您，但不影响使用客服其他功能。</p>
          <p>2）调用的敏感权限；</p>
          <p>a.当您使用图片或者视频功能，我们需要获取<b>您设备的存储权限</b>/相册权限，若您拒绝相关权限，您将无法使用功能，但不影响您使用其他客服功能；</p>
          <p>b.当您使用拍照时，我们需要获取您<b>设备的摄像头</b>(照相)权限，若您拒绝相关权限，您将无法使用功能，但不影响您使用其他客服功能；</p>
          <p>c.当您使用摄像功能时，我们需要获取您<b>设备的摄像头</b>(照相)权限和<b>麦克风(录制音频)</b>权限,，若您拒绝相关权限，您将无法使用功能，但不影响您使用其他客服功能</p>
          
          <p class="subsection-title">2.2.6 其他业务功能</p>
          <p>1）使用剪切板</p>
          <p>在您分享或者被分享、参加活动的场景下，客户端需要<b>读取您的剪切板信息</b>，使用目的为读取其中包含的口令、链接，以实现跳转、分享、活动联动功能。我们在本地识别出功能有关的剪切板内容时，会将其上传至服务器。剪切板信息属于该功能的必须信息。</p>
          <p>在搜索框、编辑昵称或其他文本输入框中使用复制粘贴功能时，会<b>读取您的剪切板信息</b>。客户端会将粘贴的剪切板信息（或者您手动输入的内容），作为搜索关键词或者文本信息，上传至服务器，用于搜索、编辑昵称、客服文本消息、反馈申诉或其他文本输入框功能。剪切板信息属于该功能的非必须信息，若您不想提供，可以不使用输入框粘贴功能，但可以选择使用手动输入。</p>
          <p>2）推送通知</p>
          <p>我们会通过您设备的系统通知，向您推送您的服务信息和您可能感兴趣的岗位消息。<b>第三方推送SDK</b>会收集使用您的个人设备信息（包括软件列表）、网络信息（包括WLAN接入点），上述信息属于该功能的必须信息，若您不提供，将无法使用消息推送通知功能，同时您可选择前往系统APP详情关闭系统通知。</p>
          <p>腾讯云推送SDK会涉及存储权限用于存储推送通道的标识,但您无需授权存储权限，依然可以使用推送功能。推送通知使用第三方推送SDK（包括腾讯云推送、华为推送、小米推送、vivo推送、魅族消息推送）来实现。</p>
          <p>3）基于系统权限的附加服务</p>
          <p>在为您提供前述功能或第三方SDK收集使用您的个人信息时，部分场景需要您同意我们获取设备的相应系统权限。APP涉及的系统权限默认均为关闭状态，只有在您首次进入特定使用场景时，APP才会通过弹窗申请权限来获取您的同意。您可在您的设备设置或联系我们客服中逐项查看权限的状态，可自行决定这些权限随时的开启或关闭。</p>
          <p>4）自启动和关联启动说明</p>
          <p>我们不会自动启动应用，但当您点击广告后，一些广告会关联启动第三方APP，不点击广告不会关联启动，或者我们提示您开始导航时，若您点击开始导航，会根据您的选择关联启动高德地图让您方便开启导航，不点击开始导航不会关联启动。</p>
        </div>

        <p><b>您开启任一权限即代表您授权我们可以收集和使用相关个人信息来为您提供对应服务，您一旦关闭任一权限即代表您取消了授权，我们将不再基于对应权限继续收集和使用对应个人信息，也无法为您提供该权限所对应的服务。但是，您关闭权限的决定不会影响此前基于您的授权所进行的信息收集及使用。</b></p>

        <p class="p" style="margin-left:0.0000pt;text-indent:0.0000pt;">
          2.2.7 <b>当您使用我们的服务时，我们需要您同意我们使用如下权限</b>，以便为您提供持续稳定的服务支持，同时有助于我们不断改善自身服务，从而使您在使用我们服务过程中获得最优体验。我们需要您同意的权限用途及原因如下：
        </p>
        <p>2.2.7.1 访问网络链接：用于APP基础功能；用于和服务器通信，实现联网功能，保障软件与服务的正常运行；</p>
        <p>2.2.7.2 获取网络信息状态：用于APP基础功能；用于和服务器通信，实现联网功能，保障软件与服务的正常运行；</p>
        <p>2.2.7.3 获取当前wifi接入状态：用于APP基础功能；用于和服务器通信，实现联网功能，保障软件与服务的正常运行；</p>
        <p>2.2.7.4 通过wifi辅助定位，完成安全保障，获取您附近的招聘职位以及提供基于地理位置的服务；</p>
        <p>2.2.7.5 允许程序访问电话状态: 读取设备通话状态和识别码，识别手机设备ID，用于完成账号登录、安全保障主要功能；</p>
        <p>2.2.7.6 通过GPS芯片接收卫星的定位信息需要获取精确的位置（通过GPS）android.permission.ACCESS_ FINE _LOCATION权限：我们将在选择城市页面发起权限动态请求，用于完成安全保障、招聘信息（您附近的职位）以及基于地理位置的服务（LBS）相关功能；</p>
        <p>2.2.7.7 通过wifi或基站的方式获取定位信息需要获取粗略的位置（通过wifi、基站）android.permission.ACCESS_COARSE_LOCATION权限：辅助定位，用于完成安全保障、招聘信息（您附近的职位）以及基于地理位置的服务（LBS）相关功能；</p>
        <p>2.2.7.8 允许程序写入外部存储需要获取读写外部存储android.permission.WRITE_EXTERNAL_STORAGE权限：我们将在IM聊天页面，反馈页面，客服聊天页面上传/下载文件和图片时发起动态请求，您能在app中保存商家提供的相关资料，也能在app中保存客服提供的相关资料；</p>
        <p>2.2.7.9 允许程序读取外部存储需要获取访问外部存储android.permission.READ_EXTERNAL_STORAGE权限：用于App读取存储中的图片、文件内容，保证您能在app中使用之前保存的信息，向客服提供照片／截图；</p>
        <p>2.2.7.10 允许访问摄像头进行拍照需要获取使用相机android.permission.CAMERA权限：我们将在IM聊天页面，反馈页面，客服聊天页面您主动点击启用相机时动态请求权限，保障实现头像上传、报名、意见反馈、与客服沟通时用到的拍照/录制视频，扫描二维码相关功能；</p>
        <p>2.2.7.11 允许震动：用于消息收到通知时提示用户；</p>
        <p>2.2.7.12 获取已安装的应用列表(软件列表/软件安装列表)：用于点击岗位地址详情调用手机已安装的地图应用；</p>
        <p>2.2.7.13 允许获取运行的APP：用于APP基础功能；用于和服务器通信，实现联网功能，保障软件与服务的正常运行；</p>
        <p>2.2.7.14 允许读取/监听/写入/清除系统剪切板：用于IM聊天过程中复制文字和通讯方式，防止信息被篡改；</p>

        <div class="table-section">
          <p class="table-title">权限详情表</p>
          <table class="info-table">
            <thead>
              <tr>
                <th>权限名称</th>
                <th>权限功能说明</th>
                <th>使用场景或目的</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>android.permission.REQUEST_INSTALL_PACKAGES</td>
                <td>允许安装应用灰度包</td>
                <td>用于灰度更新时</td>
              </tr>
              <tr>
                <td>android.permission.DOWNLOAD_WITHOUT_NOTIFICATION</td>
                <td>允许安装应用灰度包</td>
                <td>用于灰度更新时</td>
              </tr>
              <tr>
                <td>android.permission.INSTALL_PACKAGES</td>
                <td>允许安装应用灰度包</td>
                <td>用于灰度更新时</td>
              </tr>
              <tr>
                <td>android.permission.READ_MEDIA_VIDEO</td>
                <td>允许资源访问</td>
                <td>用于兼容Android Q系统</td>
              </tr>
              <tr>
                <td>android.permission.READ_MEDIA_IMAGES</td>
                <td>允许资源访问</td>
                <td>用于兼容Android Q系统</td>
              </tr>
              <tr>
                <td>android.permission.READ_MEDIA_AUDIO</td>
                <td>允许资源访问</td>
                <td>用于兼容Android Q系统</td>
              </tr>
              <tr>
                <td>android.permission.INTERNET</td>
                <td>允许应用使用网络</td>
                <td>用于App访问网络</td>
              </tr>
              <tr>
                <td>android.permission.CHANGE_NETWORK_STATE</td>
                <td>修改网络连接状态</td>
                <td>用于App访问网络</td>
              </tr>
              <tr>
                <td>android.permission.CHANGE_WIFI_STATE</td>
                <td>修改Wi-Fi连接状态</td>
                <td>用于App访问网络</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>2.2.8 同时，为了增强平台的求职招聘过程中的安全性，尽可能保障您或其他用户在招聘求职过程中的人身、财产安全免遭侵害，我们会收集您的以下个人信息：主要包括</p>
        <p>2.2.8.1 为了进行统计分析，排查异常信息、为您提供一致的服务以及更好的用户体验，当您使用本产品时，我们会主动向您收集个人常用设备信息，包括网络质量数据、移动网络信息（包括运营商名称）、分辨率、移动终端随机存储内存、接入网络的方式，硬件型号、操作系统版本号、国际移动设备识别码、唯一设备标识符（IMEI/android ID/IDFA/OPENUDID/GUID、SIM 卡 IMSI 信息）、获取设备SN、获取设备传感器、设备传感器服务、获取网络接口MAC地址、访问设备网卡信息、网络设备硬件地址、WIFI的SSID/Mac／BSSID、IP 地址、WLAN接入点、软件版本号、网络质量数据，需要获取允许程序访问电话状态.android.permission.READ_PHONE_STATE权限，并对这些唯一标识信息进行关联。</p>
        <p>2.2.8.2 根据相关法律法规要求，同时，为了统计本平台用户使用情况，优化本平台的产品与/或服务，为您提供更好的服务体验，当您使用本平台时，我们会自动收集使用本平台的详细信息并作为网络日志进行保存，包括投递记录、订单信息、网络诊断、卡顿信息、点击信息、关卡成功或失败情况、浏览记录和点击记录，并根据相关法律法规要求进行保存。</p>
        <p>2.2.8.3 为了预防恶意程序、保障运营质量及效率，我们会在后台收集安装的应用信息或正在运行的进程信息、应用程序的总体运行、使用情况与频率、应用崩溃情况、总体安装使用情况、性能数据、应用来源、请求Activity服务、读/写系统设置、读写日程、请求传感器服务。</p>
        <p>2.2.8.4 为验证您的身份信息，防止他人未经授权访问您的账号，我们会在您授权同意后，访问您的手机的设备名称、设备型号、硬件序列号、操作系统和应用程序版本及类型、登录IP地址。否则将无法利用身份信息验证的方式保障您的账户安全。</p>
        <p>2.2.8.5 为实现更精准的广告投放，我们会在您授权同意后，请求广告或广告展示期间，第三方SDK可能会访问您的手机设备标识符（如IMEI、OAID、IMSI、ICCID、GAID（仅GMS服务）、MEID、设备序列号）、无线网SSID名称、WiFi路由器MAC地址、设备的MAC地址、Android ID、品牌、软件安装列表、型号、软件系统版本、分辨率、网络信号强度、IP地址、设备语言、传感器等信息。</p>

        <p><b>2.2.9 您可以通过联系{{ platformConfig.platformName }}客服来撤回您已经授权本平台收集个人信息的途径。平台客服热线：{{ platformConfig.customerService }}</b></p>

        <p>2.3 第三方向您收集的信息</p>
        <p>2.3.1 我们在提供服务过程中，将涉及交易对方提取您相关个人信息的情况，在此情况下，您应当允许我们向交易对方提供与您交易所需的个人信息。</p>
        <p>2.3.2 我们可能会与第三方服务机构合作，在我们平台或线下服务为您接入第三方服务（投放广告、链接或者其它形式的推广内容），我们不会将您提供给我们的个人信息与第三方服务商共享，也不会代表第三方服务商为其收集您的个人信息。通过我们服务接入的第三方服务商可能有自己的隐私权政策，其不受本《隐私权政策》的约束。 第三方服务提供商可能会根据其自己的隐私权政策收集为您提供服务所需的个人信息，我们将尽合理的努力要求第三方服务商在处理您的个人信息时遵守相关法律法规，尽力要求其采取相关的保密和安全措施，但我们无法保证其一定会按照我们提出的要求采取相应措施，还请您审慎选择。</p>

        <p><b>2.4 您充分知晓，在以下情形下我们收集、使用您的个人信息无需征得您的授权同意：</b></p>
        <p><b>2.4.1 与国家安全、国防安全有关的；</b></p>
        <p><b>2.4.2 与公共安全、公共卫生、重大公共利益有关的；</b></p>
        <p><b>2.4.3 与犯罪侦查、起诉、审判和判决执行有关的；</b></p>
        <p><b>2.4.4 出于维护个人信息主体或其他个人的生命、财产重大合法权益但又难以得到本人同意的；</b></p>
        <p><b>2.4.5 所收集的个人信息是个人信息主体自行向社会公众公开的；</b></p>
        <p><b>2.4.6 从合法公开披露的信息中收集的您的个人信息的；</b></p>
        <p><b>2.4.7 根据您要求签订和履行合同所必需的；</b></p>
        <p><b>2.4.8 用于维护所提供服务的安全稳定运行所必需的；</b></p>
        <p><b>2.4.9 法律法规规定的其他情形。</b></p>

        <p><b>2.5 根据法律规定，向第三方提供经去标识化处理的个人信息，且确保数据接收方无法复原并重新识别个人信息主体的，不属于个人信息的对外共享、转让及公开披露行为，对此类数据的保存及处理将无需另行向您通知并征得您的同意。</b></p>
      </section>

      <section class="section">
        <h4><b>第三条 如何使用您的个人信息</b></h4>
        <p>3.1 我们会根据本《隐私政策》的约定并为实现平台服务功能对所收集的个人信息进行使用。</p>
        <p><b>3.2 请您注意，对于您在使用平台服务时所提供的所有个人信息，除非您删除或通过相关设置拒绝我们收集，否则您将在使用服务期间、账号注销前持续授权我们使用，在您注销账号后，我们将立即停止使用并删除您的个人信息。</b></p>
        <p><b>3.3 若你提供的信息中含有其他用户的个人信息，在向我们提供这些个人信息之前，您需确保您已经取得合法的授权。</b></p>
        <p><b>3.4 若我们将将收集的个人信息用于本政策未载明的其他用途，或者将基于特定目的收集而来的信息用于其他目的，或者我们主动从第三方处获取您的个人信息，均会事先获得您的同意。</b></p>
        <p><b>3.5 若我们从第三方处间接获取您的个人信息，我们会在收集前明确以书面形式要求该第三方在已依法取得您同意后收集，并向您告知共享的信息内容。涉及敏感信息的，在提供给我们使用前需经过您的明确确认，要求第三方对个人信息来源的合法性和合规性作出承诺。如第三方有违反行为的，我们会明确要求对方承担相应法律责任，我们会使用不低于我们对自身用户个人信息同等的保护手段与措施对间接获取的个人信息进行保护。</b></p>
        <p><b>3.6 如我们平台停止运营，我们将及时停止继续收集您个人信息的活动，将停止运营的通知以逐一送达或公告的形式通知您，并对我们所持有的与已关停业务相关的个人信息进行删除。</b></p>
      </section>

      <section class="section">
        <h4><b>第四条 我们如何使用Cookie和同类技术</b></h4>
        <p><b>4.1 Cookie</b></p>
        <p>当您使用我们的App或网站时，我们可能通过Cookies或同类技术收集您的设备型号，操作系统、唯一设备标识符、登录IP地址信息，以及缓存您的浏览信息、点击信息，以查看您的网络环境。通过Cookies，我们可以在您访问网站时识别您的身份，并不断优化网站的用户友好程度，并根据您的需要对网站做出调整。您也可以更改浏览器的设置，使浏览器不接受我们网站的Cookies，但这样可能会影响您对网站的部分功能的使用。</p>
        
        <p><b>4.2 网站信标和像素标签</b></p>
        <p>除 Cookie 外，我们还会在网站上使用网站信标和像素标签等其他同类技术。例如，我们向您发送的电子邮件可能含有链接至我们网站内容的点击 URL。如果您点击该链接，我们则会跟踪此次点击，帮助我们改善客户服务。网站信标通常是一种嵌入到网站或电子邮件中的透明图像。借助于电子邮件中的像素标签，我们能够获知电子邮件是否被打开。</p>
        
        <p><b>4.3 Do Not Track（请勿追踪）</b></p>
        <p>很多网络浏览器均设有 Do Not Track 功能，该功能可向网站发布 Do Not Track 请求。目前，主要互联网标准组织尚未设立相关政策来规定网站应如何应对此类请求。但如果您的浏览器启用了 Do Not Track，那么我们的所有网站都会尊重您的选择。</p>
        
        <p><b>4.4 SDK（软件开发工具包）关于信息的收集及使用</b></p>
        <p><b>4.4.1 为保障学姐兼职App的稳定运行或实现相关功能，我们可能会接入由第三方提供的软件开发包（SDK）实现前述目的。我们会尽到审慎义务，对合作方获取信息的软件工具开发包（SDK）进行严格的安全监测，以保护数据安全。</b></p>
        <p><b>4.4.2 我们接入的第三方SDK主要服务于您以及其他的用户的需求，因此在满足新的服务需求及业务功能变更时，我们可能会调整我们接入的第三方SDK，以下为第三方SDK说明。</b></p>
        
        <div class="table-section">
          <p class="table-title">三方SDK列表</p>
          <table class="sdk-table">
            <thead>
              <tr>
                <th>SDK列表</th>
                <th>场景描述</th>
                <th>使用目的</th>
                <th>共享方式</th>
                <th>收集个人信息类型</th>
                <th>第三方机构名称</th>
                <th>第三方隐私政策链接/官方链接</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>移动智能终端补充设备标识体系统一调用SDK</td>
                <td>移动安全联盟广告标识符</td>
                <td>提供设备标识与安全风控服务</td>
                <td>SDK本机采集</td>
                <td>OAID、运营商信息</td>
                <td>中国信息通信研究院</td>
                <td><a href="https://www.msa-alliance.cn/col.jsp?id=122" target="_blank">https://www.msa-alliance.cn/col.jsp?id=122</a></td>
              </tr>
              <tr>
                <td>腾讯云IM SDK</td>
                <td>在用户使用聊天功能时使用</td>
                <td>用于您和招聘者在线沟通</td>
                <td>SDK本机采集</td>
                <td>设备信息（IMEI、OAID、MAC、Android ID、IDFA、OpenUDID、GUID、设备序列号、SIM 卡 IMSI 信息）、WIFI的SSID/BSSID/IP地址、获取录音信息、剪切板读写、应用运行列表</td>
                <td>腾讯云计算（北京）有限责任公司</td>
                <td><a href="https://cloud.tencent.com/document/product/269/58094" target="_blank">https://cloud.tencent.com/document/product/269/58094</a></td>
              </tr>
              <tr>
                <td>创蓝闪验SDK</td>
                <td>在用户使用手机号一键登录时使用</td>
                <td>一键登录</td>
                <td>SDK本机采集</td>
                <td>Android ID、运营商信息、设备相关信息（设备序列号、设备型号、操作系统版本、设备设置、 MAC 地址及 IMEI 、 IDFA 、 OAID ）、设备位置信息（IP 地址、 GPS 位置以及能够提供相关信息的Wi-Fi接入点、蓝牙和基站传感器信息）、访问网络、网络信息状态、网络状态、修改WIFI状态、允许改变网络连接状态、读取手机状态、网络类型、应用任务列表、SIM状态信息</td>
                <td>上海璟梦信息科技有限公司</td>
                <td><a href="https://doc.chuanglan.com/document/T98GE1KYCZDMJDHN" target="_blank">https://doc.chuanglan.com/document/T98GE1KYCZDMJDHN</a></td>
              </tr>
              <tr>
                <td>号码认证</td>
                <td>在用户使用移动手机号一键登录时使用</td>
                <td>一键登录</td>
                <td>SDK本机采集</td>
                <td>OAID、Android ID、访问网络、网络信息状态、网络状态、修改WIFI状态、网络类型、IP地址、运营商类型、本机号码信息、允许改变网络连接状态、读取手机状态、IMSI、IMEI、应用任务列表、设备类型、手机操作系统、硬件厂商、SIM状态信息</td>
                <td>中移互联网有限公司</td>
                <td><a href="https://wap.cmpassport.com/resources/html/contract2.html" target="_blank">https://wap.cmpassport.com/resources/html/contract2.html</a></td>
              </tr>
              <tr>
                <td>联通认证SDK</td>
                <td>在用户使用联通手机号一键登录时使用</td>
                <td>一键登录</td>
                <td>SDK本机采集</td>
                <td>OAID、Android ID、网络类型、IP地址、运营商类型、本机手机号、手机设备类型、手机操作系统、硬件厂商、IMSI、IMEI、SIM状态信息</td>
                <td>联通在线信息科技有限公司</td>
                <td><a href="https://msv6.wosms.cn/html/oauth/protocol2.html" target="_blank">https://msv6.wosms.cn/html/oauth/protocol2.html</a></td>
              </tr>
              <tr>
                <td>电信SDK</td>
                <td>在用户使用电信手机号一键登录时使用</td>
                <td>一键登录</td>
                <td>SDK本机采集</td>
                <td>OAID、Android ID、访问网络、IP地址、网络信息状态、网络状态、修改WIFI状态、网络类型、允许改变网络连接状态、读取手机状态、IMSI、IMEI、应用任务列表、运营商类型、本机手机号、手机设备类型、手机操作系统、硬件厂商、SIM状态信息</td>
                <td>世纪龙信息网络有限责任公司</td>
                <td><a href="https://e.189.cn/sdk/agreement/content.do?type=main&appKey=&hidetop=true&returnUrl=" target="_blank">https://e.189.cn/sdk/agreement/content.do?type=main&appKey=&hidetop=true&returnUrl=</a></td>
              </tr>
              <tr>
                <td>友盟+应用性能监控SDK</td>
                <td>进行APP数据统计分析</td>
                <td>数据统计分析</td>
                <td>SDK本机采集</td>
                <td>设备信息（Android ID/IDFA/IDFV/OAID/OpenUDID/GUID）、 网络信息</td>
                <td>友盟同欣（北京）科技有限公司</td>
                <td><a href="https://www.umeng.com/page/policy" target="_blank">https://www.umeng.com/page/policy</a></td>
              </tr>
              <tr>
                <td>友盟+移动统计SDK</td>
                <td>进行APP数据统计分析</td>
                <td>数据统计分析</td>
                <td>SDK本机采集</td>
                <td>设备信息（Android ID/IDFA/IDFV/OAID/OpenUDID/GUID）、 网络信息</td>
                <td>友盟同欣（北京）科技有限公司</td>
                <td><a href="https://www.umeng.com/page/policy" target="_blank">https://www.umeng.com/page/policy</a></td>
              </tr>
              <tr>
                <td>鲸鸿动能SDK</td>
                <td>个性化广告服务</td>
                <td>提供个性化广告推荐服务</td>
                <td>SDK本机采集</td>
                <td>设备标识符（包含OAID、ODID）、设备信息（设备型号、设备硬件信息、操作系统、系统设置、设备使用信息）、应用基本信息、应用设置信息、应用使用信息、传感器信息（陀螺仪、加速度计、旋转矢量传感器、磁力计、气压计）、网络信息、运营商信息、IP地址、广告互动信息和可选个人信息：设备标识符（包含Android ID）、WLAN信息（WiFi状态、WiFi参数、WiFi列表、BSSID与SSID）</td>
                <td>华为软件技术有限公司</td>
                <td><a href="https://developer.huawei.com/consumer/cn/doc/HMSCore-Guides/whale-hong-kinetic-energy-sdk-privacy-statement-0000001658283582" target="_blank">https://developer.huawei.com/consumer/cn/doc/HMSCore-Guides/whale-hong-kinetic-energy-sdk-privacy-statement-0000001658283582</a></td>
              </tr>
              <tr>
                <td>Crash SDK</td>
                <td>进行APP崩溃日志收集</td>
                <td>崩溃日志收集</td>
                <td>SDK本机采集</td>
                <td>设备信息（UUID、设备品牌、设备型号、设备ROM版本）、网络信息（IP地址、网络类型、网络状态）、时间戳、应用信息（应用包名、应用版本号）、开发者主动上传的数据（自定义标识、日志）</td>
                <td>广州市动景计算机科技有限公司</td>
                <td><a href="https://yueying-docs.effirst.com/privacy.html" target="_blank">https://yueying-docs.effirst.com/privacy.html</a></td>
              </tr>
            </tbody>
          </table>
        </div>

        <p><b>4.4.3 为了向您提供更好地服务，我们还会使用部分无需收集您个人信息的第三方SDK，以下是未收集您个人信息但仍会在您使用{{ platformConfig.platformName }}APP时可能会向您提供服务的第三方SDK及业务场景清单：</b></p>

        <p><b>我们会对授权合作伙伴获取有关信息的SDK进行严格的安全检测，并与授权合作伙伴约定严格的数据保护措施，令其按照本政策以及其他任何相关的保密和安全措施来处理个人信息。</b></p>
      </section>

      <section class="section">
        <h4><b>第五条 我们如何共享、转让、公开披露您的信息</b></h4>
        <p><b>5.1 共享</b></p>
        <p>我们将严格遵守法律法规，对您的个人信息予以保密，除以下情况除外，我们不会与平台提供者以外的公司、组织和个人共享您的个人信息。</p>
        <p>5.1.1 在获取明确同意的情况下共享：获得您的明确同意后，我们会与其他方共享您的个人信息。您通过平台达成的交易，我们会根据您的选择，将与交易有关的必要信息共享给交易相对方，以实现您的交易及服务需求。如您点击报名某招聘企业的兼职、实习招聘、活动等，报名成功视为您明确同意，我们与该企业共享您的个人信息。</p>
        <p>5.1.2 在法定情形下的共享：我们可能会根据法律法规规定、诉讼、争议解决需要，或按行政、司法机关依法提出的要求，对外共享您的个人信息。</p>
        <p>5.1.3 在法律法规允许的范围内，为维护您或其它用户的生命、财产安全等合法权益或是社会公共利益而有必要提供。</p>
        <p>5.1.4 与我们的关联公司共享：您的个人信息可能会与我们关联公司共享。我们只会共享必要的个人信息，且受本隐私政策中所声明目的的约束。<b>如果我们共享您的个人敏感信息或关联公司改变个人信息的使用目的，将再次征求您的授权同意。</b></p>
        <p>5.1.5 与授权合作伙伴共享：我们可能委托授权合作伙伴为您提供某些服务或代表我们履行职能，我们仅会出于本隐私权政策声明的合法、正当、必要、特定、明确的目的共享您的信息，授权合作伙伴只能接触到其履行职责所需信息，且不得将此信息用于其他任何目的。</p>

        <p><b>5.2 转让</b></p>
        <p><b>5.2.1 我们不会将您的个人信息转让给任何公司、组织和个人，但以下情况除外：</b></p>
        <p><b>5.2.2 事先获得您明确的同意或授权；</b></p>
        <p><b>5.2.3 根据适用的法律法规、法律程序的要求、强制性的行政或司法要求而必须进行提供；</b></p>
        <p><b>5.2.4 根据与您签署的相关协议（包括在线签署的电子协议以及相应的平台规则）或其他的法律文件约定而提供；</b></p>
        <p><b>5.2.5 我们会要求新的持有您个人信息的公司、组织继续受本政策的约束，否则我们将要求该公司、组织和个人重新向您征求授权同意。</b></p>

        <p><b>5.3 公开披露 我们仅会在以下情况下，公开披露您的个人信息：</b></p>
        <p>5.3.1 获得您明确同意或基于您的主动选择，我们可能会公开披露您的个人信息；</p>
        <p>5.3.2 如果我们确定您出现违反法律法规或严重违反平台相关协议及规则的情况，或为保护平台用户或公众的人身财产安全免遭侵害，我们可能依据法律法规或征得您同意的情况下披露关于您的个人信息。</p>

        <p><b>5.4 共享、转让、公开披露个人信息时事先征得授权同意的例外</b></p>
        <p><b>5.4.1 以下情形中，共享、转让、公开披露您的个人信息无需事先征得您的授权同意：</b></p>
        <p><b>a.与国家安全、国防安全有关的；</b></p>
        <p><b>b.与公共安全、公共卫生、重大公共利益有关的；</b></p>
        <p><b>c.与犯罪侦查、起诉、审判和判决执行等司法或行政执法有关的；</b></p>
        <p><b>d.出于维护您或其他个人的生命、财产等重大合法权益但又很难得到本人同意的；</b></p>
        <p><b>e.您自行向社会公众公开的个人信息；</b></p>
        <p><b>f.从合法公开披露的信息中收集个人信息的，如合法的新闻报道、政府信息公开等渠道。</b></p>
        <p><b>5.4.2 请知悉，根据适用的法律法规，若我们对个人信息采取技术措施和其他必要措施进行处理，使得数据接收方无法重新识别特定个人且不能复原，则此类处理后数据的共享、转让、公开披露无需另行向您通知并征得您的同意。</b></p>
      </section>

      <section class="section">
        <h4><b>第六条 我们如何保护您的个人信息</b></h4>
        <p>6.1 我们非常重视个人信息安全，并采取一切合理可行的措施持续保护您的个人信息，防止个人信息遭到未经授权访问、公开披露、使用、修改、损坏或丢失。</p>
        <p>6.2 我们已采用符合行业标准的安全防护措施来保护您的个人信息，防止数据遭到未经授权的访问、公开披露、使用、修改、损坏或丢失。我们会采取一切合理可行的措施，保护您的个人信息。</p>
        <p><b>6.3 我们会采取合理可行的措施，尽力避免收集无关的个人信息，我们只会在达成本政策所述目的所需的期限内保留您的个人信息，除非法律有强制的存留要求。</b></p>
        <p><b>6.4 请您理解，由于技术的限制以及可能存在的各种恶意手段，在互联网行业，即便我们竭尽所能加强安全措施，但也不可能始终保证信息百分之百的绝对安全。您需要了解和知悉，您接入平台服务所用的系统和通讯网络，有可能因我们可控范围外的其他因素而出现问题，在此情形下，我们会依法尽力协助解决。</b></p>
        <p><b>6.5 如不幸发生信息安全事故，我们将按照法律法规的要求,及时向您告知：安全事件的基本情况和可能的影响、 我们已采取或将要采取的处置措施、您可自主防范和降低风险的建议等。我们同时将及时将事件相关情况以邮件、信函、电话等适合的方式告知您；难以逐一告知信息主体时，我们会采取合理、有效的方式发布公告。同时，我们还将按照监管部门要求，主动上报信息安全事件的处置情况。</b></p>
        <p>6.6 在您的个人信息超出保留期间后，我们会根据适用法律的要求删除您的个人信息。</p>
        <p><b>6.7 互联网并非绝对安全的环境，使用平台服务时，我们强烈建议您不要使用非本平台推荐的通信方式发送给您的信息。</b></p>
        <p>6.8 在使用平台服务进行网上交易时，您不可避免地要向交易对方或潜在的交易对方披露自己的个人信息，如联络方式或联系地址。请您妥善保护自己的个人信息，仅在必要的情形下向他人提供。如您发现自己的个人信息尤其是您的账户或密码发生泄露，请您立即联络平台客服，以便我们根据您的申请采取相应措施。</p>
        <p><b>6.9 请注意，您在使用我们服务时自愿共享甚至公开分享的信息，可能会涉及您或他人的个人信息甚至个人敏感信息。请您更加谨慎地考虑，是否在使用我们的服务时共享甚至公开分享相关信息。</b></p>
        <p><b>6.10 请使用复杂密码，协助我们保证您的账号安全。我们将尽力保障您发送给我们的所有信息的安全性。</b></p>
      </section>

      <section class="section">
        <h4><b>第七条 我们如何保存您的个人信息</b></h4>
        <p><b>7.1 保存期限</b></p>
        <p>7.1.1在您使用平台服务期间，我们将持续保存您的用户个人信息。</p>
        <p>7.1.2 我们承诺始终按照法律的规定在合理必要期限内存储您个人信息，您的服务信息、交易信息保存时间为交易完成之日起三年。法律、行政法规另有规定的，依照其规定。</p>
        <p><b>7.2保存地域</b></p>
        <p>7.2.1 您的个人信息将全部被存储于中华人民共和国境内。</p>
        <p>7.2.2 目前我们不存在向境外提供个人信息的场景。</p>
      </section>

      <section class="section">
        <h4><b>第八条 管理、查看或删除您的个人信息</b></h4>
        <p>我们非常尊重您对自己的个人信息所享有的权利。我们保障您对个人信息所享有的访问、更正、删除、管理等权利。</p>
        <p><b>8.1 访问和更正您的个人信息</b></p>
        <p>8.1.1 除法律法规另有规定之外，您有权行使数据访问权。当您发现我们处理关于您的个人信息有错误或者您有其他修改、补充需求时， 您也有权要求我们或自行予以更正。如果您希望访问或修改您在平台上的账号信息，包括头像、姓名、性别、生日、职业、电话、微信、QQ等， 您可以通过访问我们的服务进行操作（可通过点击"我的"，进入个人主页后，点击"我的简历"功能后进行操作）。</p>
        <p>8.1.2 在以下情形中，您可以向平台提出删除个人信息的请求：</p>
        <p>a.如果我们处理个人信息的行为违反相关的法律法规；</p>
        <p>b.如果我们收集、使用您的个人信息，却未征得您的同意；</p>
        <p>c.如果我们处理个人信息的行为违反了与您的约定或法律的规定；</p>
        <p>d.如果您不再使用平台服务，或者您注销了相关账号；</p>
        <p>e.如果我们不再为您提供产品及/或服务。</p>

        <p><b>8.2 注销账号</b></p>
        <p>8.2.1 您有权随时注销您在平台服务中注册的账号。为保障账号及财产安全，您可以进入"我的"---"帐号和安全"中进行帐号注销。</p>
        <p>8.2.2 请您注意，注销平台账号是不可恢复的操作。在注销账号之后，我们将停止为您提供服务，并立即删除该账号项下的您的个人信息，您将无法再使用本平台账号，也无法找回您在本平台的与账户相关的任何内容或信息（包括您使用相同的手机号码再次注册并使用{{ platformConfig.platformName }}服务）。</p>

        <p><b>8.3 在以下情形下，我们可能无法响应您的请求</b></p>
        <p><b>8.3.1 与国家安全、国防安全有关的；</b></p>
        <p><b>8.3.2 与公共安全、公共卫生、重大公共利益有关的；</b></p>
        <p><b>8.3.3 与犯罪侦查、起诉和审判等有关的；</b></p>
        <p><b>8.3.4 有证据表明您存在主观恶意或滥用权利的；</b></p>
        <p><b>8.3.5 响应您的请求将导致其他个人、组织的合法权益受到严重损害的</b></p>
        <p><b>8.3.6 涉及商业秘密的。</b></p>
      </section>

      <section class="section">
        <h4><b>第九条 我们如何处理未成年人的信息</b></h4>
        <p>9.1 在电子商务活动中我们推定您具有相应的民事行为能力。如您为未成年人，我们要求您请您的父母或监护人仔细阅读本隐私权政策，并在征得您的父母或监护人同意的前提下使用我们的服务或向我们提供信息。</p>
        <p>9.2 对于经父母或监护人同意使用我们的产品或服务而收集未成年人个人信息的情况，我们只会在法律法规允许、父母或监护人明确同意或者保护未成年人所必要的情况下使用、共享、转让或披露此信息。</p>
      </section>

      <section class="section">
        <h4><b>第十条 本政策如何更新</b></h4>
        <p>10.1 我们的服务发生以下变化时，我们将及时对本《隐私权政策》进行相应的修订：</p>
        <p>10.1.1 平台服务所涉业务功能发生变更，导致处理个人信息的目的、类型、使用方式发生变更；</p>
        <p>10.1.2 您参与个人信息处理方面的权利及其行使方式发生重大变化；</p>
        <p>10.1.3 我们负责处理您的个人信息安全的部门的联络方式发生变更；</p>
        <p>10.1.4 发生其他可能影响用户个人信息安全或影响用户隐私权利的变更等。</p>
        <p>10.2 《隐私权政策》修订后平台服务相关界面发布最新版本并以弹窗、推送通知等合理的方式告知用户，以便用户及时了解《隐私权政策》的最新版本。</p>
        <p>10.3未经您的明确同意，我们不会削减您基于本《隐私政策》所享有的权利。</p>
        <p>10.4如无特殊说明，修订后的《隐私权政策》自公布之日起生效。</p>
      </section>

      <!-- 继续添加其他章节... -->
      <section class="section">
        <h4><b>第十一条 投诉及建议</b></h4>
        <p><b>我们已经建立投诉管理机制，如果您是兼职自然人，您可以在"我的"---"我的报名"---"兼职记录"中找到您已报名的交易记录，并点击拟投诉商户进入"报名单详情"，点击"投诉、举报"，或在"消息"中直接联系在线客服或直接拨打我们的客服电话{{ platformConfig.customerService }}进行投诉、举报，我们将在收到您的反馈后十五日内答复，若您对答复意见不满意，您可以再次通过客户服务进行申诉。</b></p>
      </section>

      <section class="section">
        <h4><b>第十二条 法律文书送达地址确认</b></h4>
        <p>12.1 您在此确认，司法机关（包括但不限于人民法院）可以手机短信或电子邮件等现代通讯方式或邮寄方式向您送达法律文书（包括诉讼文书）</p>
        <p>12.2 您确认您同意邮寄地址为您身份证所示户口所在地，您在此确认本地址真实、有效、若本地址发生变更的，您应该及时通知平台。若您提供的送达地址不真实、不准确，或未及时向平台或司法机关告知变更后的地址，导致平台或司法机关向您发送的法律文书未被实际接收的，平台或司法机关以前述任一送达地址发出法律文书均视为送达，您应该承担由此产生的相应法律后果。</p>
      </section>

      <section class="section">
        <h4><b>第十三条 其他</b></h4>
        <p>13.1 如果您认为我们的个人信息处理行为损害了您的合法权益，您也可向有关政府部门进行反映。如果您对我们的回复不满意，特别是您认为我们的个人信息处理行为损害了您的合法权益，<b>您还可以通过向{{ platformConfig.court }}提起诉讼来寻求解决方案。</b></p>
        <p>13.2 在平台公布本《隐私权政策》或向您提供服务均视为本《隐私权政策》生效。平台停止运营或永久停止提供服务时本《隐私权政策》失效。</p>
      </section>
    </div>
  </div>
</template>

<script>
import { getPlatformConfigFromRoute } from '@/utils/platformConfig'

export default {
  name: 'PrivacyPolicy',
  data() {
    return {
      platformConfig: {}
    }
  },
  watch: {
    // 监听路由变化，重新获取平台配置
    '$route': {
      handler() {
        this.loadPlatformConfig()
      },
      immediate: true
    }
  },
  created() {
    // 在组件创建时立即设置标题，避免显示默认标题
    this.loadPlatformConfig()
  },
  methods: {
    loadPlatformConfig() {
      // 立即设置临时标题，避免显示默认标题
      document.title = '隐私协议'
      
      // 获取平台配置
      this.platformConfig = getPlatformConfigFromRoute(this.$route)
      
      // 设置最终页面标题
      document.title = `${this.platformConfig.platformName}隐私协议`
      
      // 移动端viewport优化
      if (window.innerWidth <= 768) {
        this.setMobileViewport()
      }
    },
    
    setMobileViewport() {
      // 确保viewport设置正确
      let viewport = document.querySelector('meta[name=viewport]')
      if (!viewport) {
        viewport = document.createElement('meta')
        viewport.name = 'viewport'
        document.head.appendChild(viewport)
      }
      viewport.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no'
    }
  }
}
</script>

<style scoped>
.privacy-policy-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  line-height: 1.8;
  color: #333;
  background-color: #f8f9fa;
  /* 移动端触控优化 */
  -webkit-overflow-scrolling: touch;
  -webkit-text-size-adjust: 100%;
  -ms-text-size-adjust: 100%;
}

.content {
  background: #fff;
  padding: 50px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.title {
  text-align: center;
  font-size: 28px;
  margin-bottom: 30px;
  color: #1a1a1a;
  font-weight: 600;
  padding: 25px 0;
  border-bottom: 1px solid #e9ecef;
}

.date-info {
  text-align: right;
  margin-bottom: 40px;
  color: #666;
  font-size: 14px;
  padding: 20px 0;
}

.date-info h5 {
  margin: 8px 0;
  font-size: 14px;
  font-weight: 500;
}

.section {
  margin-bottom: 50px;
  position: relative;
}

.section:last-child {
  margin-bottom: 0;
}

.section h4 {
  font-size: 22px;
  margin: 35px 0 25px 0;
  color: #1a1a1a;
  border-bottom: 2px solid #f0f0f0;
  padding-bottom: 15px;
  font-weight: 600;
}

.section:first-child h4 {
  margin-top: 0;
}

.section:first-child {
  margin-top: 0;
}

.section p {
  margin-bottom: 20px;
  text-align: justify;
  padding: 0 5px;
  line-height: 1.9;
}

.subsection {
  margin: 30px 0;
  padding-left: 25px;
  border-left: 3px solid #f8f9fa;
}

.subsection-title {
  font-weight: bold;
  font-size: 15px;
  margin: 20px 0 15px 0;
  color: #495057;
}

.table-section {
  margin: 40px 0;
  padding: 25px;
  background-color: #fafbfc;
  border-radius: 8px;
  /* 移动端表格滚动优化 */
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.table-title {
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  margin-bottom: 25px;
  color: #1a1a1a;
}

.info-table, .sdk-table {
  width: 100%;
  border-collapse: collapse;
  margin: 25px 0;
  font-size: 14px;
  background: #fff;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.info-table th, .info-table td,
.sdk-table th, .sdk-table td {
  border: 1px solid #e9ecef;
  padding: 16px 14px;
  text-align: left;
  vertical-align: top;
  line-height: 1.6;
}

.info-table th, .sdk-table th {
  background-color: #f8f9fa;
  font-weight: 600;
  color: #495057;
}

.info-table tr:nth-child(even),
.sdk-table tr:nth-child(even) {
  background-color: #fdfdfd;
}

.sdk-table {
  font-size: 13px;
}

.sdk-table th, .sdk-table td {
  padding: 12px 10px;
}

.sdk-table a {
  color: #007bff;
  text-decoration: none;
  word-break: break-all;
  /* 移动端触控优化 */
  min-height: 44px;
  display: inline-block;
  padding: 2px 0;
}

.sdk-table a:hover, .sdk-table a:focus {
  text-decoration: underline;
  outline: none;
}

/* 移动端链接触控优化 */
@media (max-width: 768px) {
  .sdk-table a {
    padding: 4px 0;
    min-height: 32px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .privacy-policy-container {
    padding: 8px;
    font-size: 14px;
    /* 禁用双击缩放 */
    touch-action: manipulation;
  }
  
  .content {
    padding: 20px 15px;
    border-radius: 8px;
  }
  
  .title {
    font-size: 20px;
    padding: 15px 0;
    margin-bottom: 20px;
    line-height: 1.4;
  }
  
  .date-info {
    margin-bottom: 25px;
    padding: 12px 0;
    font-size: 13px;
  }
  
  .date-info h5 {
    font-size: 13px;
    margin: 6px 0;
  }
  
  .section {
    margin-bottom: 30px;
  }
  
  .section h4 {
    font-size: 18px;
    margin: 20px 0 15px 0;
    padding-bottom: 10px;
    line-height: 1.3;
  }
  
  .section:first-child h4 {
    margin-top: 0;
  }
  
  .section p {
    margin-bottom: 15px;
    padding: 0;
    line-height: 1.7;
    font-size: 14px;
    text-align: left;
  }
  
  .subsection {
    margin: 20px 0;
    padding-left: 12px;
    border-left: 2px solid #f8f9fa;
  }
  
  .subsection-title {
    font-size: 14px;
    margin: 12px 0 10px 0;
    line-height: 1.4;
  }
  
  .table-section {
    margin: 25px -8px;
    padding: 15px 10px;
    border-radius: 6px;
    background-color: #fafbfc;
    /* 确保表格可以滚动 */
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .table-title {
    font-size: 16px;
    margin-bottom: 15px;
    line-height: 1.4;
  }
  
  .info-table, .sdk-table {
    font-size: 11px;
    min-width: 100%;
    border-radius: 4px;
  }
  
  .info-table th, .info-table td,
  .sdk-table th, .sdk-table td {
    padding: 8px 6px;
    line-height: 1.5;
    word-break: break-word;
  }
  
  .sdk-table th, .sdk-table td {
    padding: 6px 4px;
    font-size: 10px;
  }
  
  .sdk-table a {
    word-break: break-all;
    font-size: 9px;
  }
}

/* 超小屏幕设备适配 */
@media (max-width: 480px) {
  .privacy-policy-container {
    padding: 5px;
    font-size: 13px;
  }
  
  .content {
    padding: 15px 10px;
  }
  
  .title {
    font-size: 18px;
    padding: 12px 0;
    margin-bottom: 15px;
  }
  
  .section h4 {
    font-size: 16px;
    margin: 15px 0 12px 0;
  }
  
  .section p {
    font-size: 13px;
    line-height: 1.6;
    margin-bottom: 12px;
  }
  
  .table-section {
    margin: 20px -5px;
    padding: 12px 8px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }
  
  .table-title {
    font-size: 15px;
    margin-bottom: 12px;
  }
  
  .info-table th, .info-table td,
  .sdk-table th, .sdk-table td {
    padding: 6px 4px;
    font-size: 10px;
  }
  
  .sdk-table th, .sdk-table td {
    padding: 4px 2px;
    font-size: 9px;
  }
}

/* 横屏手机适配 */
@media (max-width: 960px) and (orientation: landscape) {
  .privacy-policy-container {
    padding: 10px 15px;
  }
  
  .content {
    padding: 25px 20px;
  }
  
  .title {
    font-size: 22px;
    padding: 15px 0;
  }
  
  .section h4 {
    font-size: 20px;
  }
  
  .section p {
    font-size: 14px;
  }
}
</style>