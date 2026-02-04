$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights"
$files = @(
    "ssd_mobilenetv1_model-shard2"
)

$destDir = "public/models"

foreach ($file in $files) {
    $url = "$baseUrl/$file"
    $output = "$destDir/$file"
    Write-Host "Downloading $file..."
    Invoke-WebRequest -Uri $url -OutFile $output
}
Write-Host "Download complete."
