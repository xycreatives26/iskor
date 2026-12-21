; =====================================================================
;  Iskor for Windows: setup wizard (NSIS, Modern UI 2)
;  Developer: JCP Villanueva  ·  Made by Joselito Christian Paulus Villanueva
; =====================================================================
Unicode true
!include "MUI2.nsh"
!include "FileFunc.nsh"

!define APPNAME    "Iskor"
!define APPVERSION "1.0.0"
!define PUBLISHER  "Joselito Christian Paulus Villanueva"
!define UNINSTKEY  "Software\Microsoft\Windows\CurrentVersion\Uninstall\Iskor"
!ifndef APPDIR
  !define APPDIR "..\dist\win-unpacked"
!endif
!ifndef OUTFILE
  !define OUTFILE "..\dist\Iskor-Setup-${APPVERSION}.exe"
!endif

Name "${APPNAME}"
Caption "${APPNAME} ${APPVERSION} Setup"
BrandingText "Iskor ${APPVERSION} · Developed by JCP Villanueva"
OutFile "${OUTFILE}"
InstallDir "$LOCALAPPDATA\Programs\Iskor"
InstallDirRegKey HKCU "Software\Iskor" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
SetCompressorDictSize 64
ShowInstDetails show
ShowUninstDetails show

VIProductVersion "${APPVERSION}.0"
VIAddVersionKey "ProductName"     "${APPNAME}"
VIAddVersionKey "ProductVersion"  "${APPVERSION}"
VIAddVersionKey "FileVersion"     "${APPVERSION}"
VIAddVersionKey "CompanyName"     "${PUBLISHER}"
VIAddVersionKey "LegalCopyright"  "Copyright (c) 2026 ${PUBLISHER}"
VIAddVersionKey "FileDescription" "${APPNAME} Setup"

; ---------- look ----------
!define MUI_ICON   "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP   "header.bmp"
!define MUI_HEADERIMAGE_UNBITMAP "header.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP   "sidebar.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "sidebar.bmp"
!define MUI_ABORTWARNING

; ---------- pages ----------
!define MUI_WELCOMEPAGE_TITLE "Welcome to Iskor"
!define MUI_WELCOMEPAGE_TEXT "This will install Iskor ${APPVERSION} on your computer.$\r$\n$\r$\nIskor lets you build quizzes, print scannable answer sheets and test papers, and grade them in seconds with your webcam or photos, completely offline.$\r$\n$\r$\nDeveloped by JCP Villanueva.$\r$\n$\r$\nClick Next to continue."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "license.txt"
!define MUI_COMPONENTSPAGE_SMALLDESC
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "Iskor is ready"
!define MUI_FINISHPAGE_TEXT "Iskor has been installed.$\r$\n$\r$\nYou can open it from the Iskor icon on your Desktop or in the Start menu.$\r$\n$\r$\nMabuhay ang mga Guro!"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Iskor.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Open Iskor now"
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "English"

; ---------- close Iskor if it is running ----------
!macro CloseIskor
  nsExec::Exec 'taskkill /IM "Iskor.exe" /F'
  Sleep 800
!macroend

Function .onInit
  !insertmacro CloseIskor
FunctionEnd

; ---------- install ----------
Section "Iskor (required)" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File /r "${APPDIR}\*.*"
  WriteUninstaller "$INSTDIR\Uninstall Iskor.exe"
  WriteRegStr HKCU "Software\Iskor" "InstallDir" "$INSTDIR"
  ; Apps & features / Programs and Features entry
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayName"     "${APPNAME}"
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayVersion"  "${APPVERSION}"
  WriteRegStr   HKCU "${UNINSTKEY}" "Publisher"       "${PUBLISHER}"
  WriteRegStr   HKCU "${UNINSTKEY}" "DisplayIcon"     "$INSTDIR\Iskor.exe,0"
  WriteRegStr   HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr   HKCU "${UNINSTKEY}" "UninstallString" "$\"$INSTDIR\Uninstall Iskor.exe$\""
  WriteRegStr   HKCU "${UNINSTKEY}" "QuietUninstallString" "$\"$INSTDIR\Uninstall Iskor.exe$\" /S"
  WriteRegStr   HKCU "${UNINSTKEY}" "Comments"        "Print, scan, grade, offline. Developed by JCP Villanueva."
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" "$0"
SectionEnd

Section "Desktop shortcut" SecDesktop
  CreateShortCut "$DESKTOP\Iskor.lnk" "$INSTDIR\Iskor.exe" "" "$INSTDIR\Iskor.exe" 0 SW_SHOWNORMAL "" "Iskor - print, scan, grade"
SectionEnd

Section "Start menu shortcut" SecStart
  CreateShortCut "$SMPROGRAMS\Iskor.lnk" "$INSTDIR\Iskor.exe" "" "$INSTDIR\Iskor.exe" 0 SW_SHOWNORMAL "" "Iskor - print, scan, grade"
SectionEnd

LangString DESC_Main    ${LANG_ENGLISH} "The Iskor program (required)."
LangString DESC_Desktop ${LANG_ENGLISH} "Put an Iskor icon on the Desktop."
LangString DESC_Start   ${LANG_ENGLISH} "Add Iskor to the Start menu."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain}    $(DESC_Main)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesktop} $(DESC_Desktop)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecStart}   $(DESC_Start)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

; ---------- uninstall ----------
Function un.onInit
  !insertmacro CloseIskor
FunctionEnd

Section "Uninstall"
  Delete "$DESKTOP\Iskor.lnk"
  Delete "$SMPROGRAMS\Iskor.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\Iskor"
  ; saved classes, quizzes and scores live in %APPDATA%\Iskor; keep them unless the teacher says otherwise
  IfSilent keepdata
  MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Also delete your saved Iskor data (classes, students, quizzes and scores)?$\r$\n$\r$\nChoose No to keep it for a future reinstall." IDNO keepdata
    RMDir /r "$APPDATA\Iskor"
  keepdata:
SectionEnd
