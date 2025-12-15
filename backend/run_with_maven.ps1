$MavenVersion = "3.9.6"
$MavenUrl = "https://archive.apache.org/dist/maven/maven-3/$MavenVersion/binaries/apache-maven-$MavenVersion-bin.zip"
$InstallDir = Join-Path $PSScriptRoot ".mvn_dist"
$MavenHome = Join-Path $InstallDir "apache-maven-$MavenVersion"
$MavenBin = Join-Path $MavenHome "bin/mvn.cmd"

# 1. Check if Maven is already installed locally
if (-not (Test-Path $MavenBin)) {
    Write-Host "Downloading Maven $MavenVersion..."
    if (-not (Test-Path $InstallDir)) {
        New-Item -ItemType Directory -Path $InstallDir | Out-Null
    }
    
    $ZipPath = Join-Path $InstallDir "maven.zip"
    Invoke-WebRequest -Uri $MavenUrl -OutFile $ZipPath
    
    Write-Host "Extracting Maven..."
    Expand-Archive -Path $ZipPath -DestinationPath $InstallDir -Force
    
    Remove-Item $ZipPath
    Write-Host "Maven installed to $MavenHome"
}

# 2. Run Spring Boot
Write-Host "Starting Spring Boot Application..."
& $MavenBin spring-boot:run
