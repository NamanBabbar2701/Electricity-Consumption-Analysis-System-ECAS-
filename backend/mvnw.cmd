@echo off
@setlocal EnableExtensions EnableDelayedExpansion

if not defined JAVA_HOME (
  echo ERROR: JAVA_HOME is not set. Install JDK 17+ and set JAVA_HOME to the JDK folder. >&2
  exit /b 1
)
if not exist "%JAVA_HOME%\bin\java.exe" (
  echo ERROR: JAVA_HOME is invalid: %JAVA_HOME% >&2
  exit /b 1
)

set "SCRIPT_DIR=%~dp0"
set "MAVEN_PROJECTBASEDIR=%SCRIPT_DIR:~0,-1%"
set WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar

if not exist "%WRAPPER_JAR%" (
  echo ERROR: Missing %WRAPPER_JAR%. Re-copy the Maven Wrapper jar into .mvn\wrapper\ >&2
  exit /b 1
)

set "JAVA_CMD=%JAVA_HOME%\bin\java.exe"

if exist "%MAVEN_PROJECTBASEDIR%\.mvn\jvm.config" (
  set "JVM_CONFIG_MAVEN_PROPS="
  for /f "usebackq delims=" %%a in ("%MAVEN_PROJECTBASEDIR%\.mvn\jvm.config") do set JVM_CONFIG_MAVEN_PROPS=!JVM_CONFIG_MAVEN_PROPS! %%a
) else (
  set "JVM_CONFIG_MAVEN_PROPS="
)

"%JAVA_CMD%" %JVM_CONFIG_MAVEN_PROPS% %MAVEN_OPTS% ^
  -classpath "%WRAPPER_JAR%" ^
  "-Dmaven.multiModuleProjectDirectory=%MAVEN_PROJECTBASEDIR%" ^
  org.apache.maven.wrapper.MavenWrapperMain %*

endlocal & exit /b %ERRORLEVEL%
