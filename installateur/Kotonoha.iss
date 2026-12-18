; Installateur Windows de Kotonoha (言の葉) — Inno Setup 6
; Construit automatiquement par GitHub Actions : iscc /DVersion=1.2.3 installateur\Kotonoha.iss
; notes.txt (nouveautés affichées pendant l'installation) est généré par installateur\notes.py

#ifndef Version
  #define Version "0.0.0"
#endif
#define Nom "Kotonoha"
#define Exe "Kotonoha.exe"

[Setup]
; Identifiant fixe : chaque nouvelle version remplace la précédente, la partie est conservée
AppId={{996F15E3-380B-49C7-AB0D-B9FE32B5D926}
AppName={#Nom}
AppVersion={#Version}
AppVerName={#Nom} {#Version}
AppPublisher=clementdewailly-sketch
AppPublisherURL=https://github.com/clementdewailly-sketch/kotonoha-releases
AppCopyright=Kotonoha — apprendre le japonais en déchiffrant des lettres
; Installation pour l'utilisateur courant : pas besoin des droits administrateur
PrivilegesRequired=lowest
DefaultDirName={localappdata}\Programs\{#Nom}
DisableProgramGroupPage=yes
DisableDirPage=auto
DisableReadyPage=yes
OutputDir=sortie
OutputBaseFilename=Kotonoha-Setup-{#Version}
SetupIconFile=..\assets\kotonoha.ico
UninstallDisplayIcon={app}\{#Exe}
UninstallDisplayName={#Nom} (言の葉)
InfoBeforeFile=notes.txt
#if VER >= 0x06060000
WizardStyle=modern hidebevels includetitlebar
WizardImageFile=images\grand-100.png,images\grand-150.png,images\grand-250.png
WizardSmallImageFile=images\petit-100.png,images\petit-150.png,images\petit-250.png
#else
WizardStyle=modern
WizardImageFile=images\grand-100.bmp,images\grand-150.bmp,images\grand-250.bmp
WizardSmallImageFile=images\petit-100.bmp,images\petit-250.bmp
#endif
Compression=lzma2/max
SolidCompression=yes
; Ferme le jeu s'il est encore ouvert pendant une mise à jour
CloseApplications=force
RestartApplications=no
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "fr"; MessagesFile: "compiler:Languages\French.isl"

[Messages]
fr.WelcomeLabel1=Bienvenue dans l'installation de Kotonoha
fr.WelcomeLabel2=Kotonoha (言の葉) va être installé sur cet ordinateur, pour ton compte uniquement (aucun droit administrateur nécessaire).%n%nTa partie, tes notes et tes réglages sont conservés lors des mises à jour.
fr.WizardInfoBefore=Nouveautés
fr.InfoBeforeLabel=Voici ce qui change dans cette version :
fr.InfoBeforeClickLabel=Clique sur Suivant pour continuer.
fr.FinishedHeadingLabel=Kotonoha est prêt
fr.FinishedLabelNoIcons=L'installation est terminée.
fr.FinishedLabel=L'installation est terminée. Tu peux lancer Kotonoha depuis le menu Démarrer.

[Tasks]
Name: "bureau"; Description: "Créer une icône sur le Bureau"; GroupDescription: "Raccourcis :"

[InstallDelete]
; Retire les bibliothèques de l'ancienne version avant de copier la nouvelle
Type: filesandordirs; Name: "{app}\_internal"

[Files]
Source: "..\dist\{#Nom}\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{autoprograms}\{#Nom}"; Filename: "{app}\{#Exe}"
Name: "{autodesktop}\{#Nom}"; Filename: "{app}\{#Exe}"; Tasks: bureau

[Run]
; Relance le jeu à la fin (y compris après une mise à jour silencieuse)
Filename: "{app}\{#Exe}"; Description: "Lancer Kotonoha"; Flags: nowait postinstall

[Code]
// Le jeu s'affiche avec Microsoft Edge WebView2 (présent sur Windows 10 et 11 à jour).
// S'il manque, on prévient et on propose la page de téléchargement officielle.
const
  CLE_WEBVIEW2 = 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';
  CLE_WEBVIEW2_32 = 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}';

function WebView2Present(): Boolean;
var
  V: String;
begin
  Result := (RegQueryStringValue(HKLM, CLE_WEBVIEW2_32, 'pv', V) and (V <> '') and (V <> '0.0.0.0'))
    or (RegQueryStringValue(HKLM, CLE_WEBVIEW2, 'pv', V) and (V <> '') and (V <> '0.0.0.0'))
    or (RegQueryStringValue(HKCU, CLE_WEBVIEW2, 'pv', V) and (V <> '') and (V <> '0.0.0.0'));
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  Code: Integer;
begin
  if (CurStep = ssPostInstall) and (not WizardSilent()) and (not WebView2Present()) then
  begin
    if MsgBox('Kotonoha a besoin de Microsoft Edge WebView2, qui ne semble pas installé sur cet ordinateur.' + #13#10#13#10 +
              'Ouvrir la page de téléchargement officielle de Microsoft ?', mbConfirmation, MB_YESNO) = IDYES then
      ShellExec('open', 'https://go.microsoft.com/fwlink/p/?LinkId=2124703', '', '', SW_SHOWNORMAL, ewNoWait, Code);
  end;
end;
