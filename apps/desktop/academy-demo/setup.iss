#define Product "西安美术学院设计艺术学院AI教学教务系统"
[Setup]
AppId=cn.xafa.design.academy.demo
AppName={#Product}
AppVersion={#Version}
DefaultDirName={localappdata}\Programs\XafaAcademy
DefaultGroupName={#Product}
UninstallDisplayIcon={app}\{#Product}.exe
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
SetupIconFile={#Stage}\resources\app\academy.ico
OutputDir={#Delivery}
OutputBaseFilename={#Product}-Windows-x64-安装包
Compression=lzma2/fast
SolidCompression=yes
WizardStyle=modern
DisableProgramGroupPage=yes
[Languages]
Name: "chinesesimplified"; MessagesFile: "ChineseSimplified.isl"
[Files]
Source: "{#Stage}\*"; DestDir: "{app}"; Excludes: "resources\workspace\*"; Flags: ignoreversion recursesubdirs createallsubdirs
Source: "{#Runtime}\package.json"; DestDir: "{app}\resources\workspace"; Flags: ignoreversion
Source: "{#Runtime}\lib\*"; DestDir: "{app}\resources\workspace\lib"; Flags: ignoreversion recursesubdirs
Source: "{#Runtime}\node_modules\*"; DestDir: "{app}\resources\workspace\node_modules"; Excludes: "*.map,*.tsbuildinfo,.modules.yaml,.pnpm-workspace-state*,.env,.env.local"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\{#Product}"; Filename: "{app}\{#Product}.exe"; AppUserModelID: cn.xafa.design.academy.demo
Name: "{userdesktop}\{#Product}"; Filename: "{app}\{#Product}.exe"; AppUserModelID: cn.xafa.design.academy.demo
[Run]
Filename: "{app}\{#Product}.exe"; Description: "启动{#Product}"; Flags: postinstall nowait skipifsilent
