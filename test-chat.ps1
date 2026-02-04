$loginBody = @{
    email = "intellectual@befapress.com"
    password = "Writer@123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:9090/api/v1/auth/login" -Method POST -Body $loginBody -ContentType "application/json"
$token = $loginResponse.accessToken

Write-Host "Token: $($token.Substring(0,30))..."
Write-Host "User ID: $($loginResponse.id)"
Write-Host "User Name: $($loginResponse.fullName)"

$headers = @{
    Authorization = "Bearer $token"
}

Write-Host "`nFetching rooms..."
$rooms = Invoke-RestMethod -Uri "http://localhost:9090/api/v1/chat/rooms" -Method GET -Headers $headers
Write-Host "Rooms Count: $($rooms.totalElements)"
foreach ($room in $rooms.content) {
    Write-Host "  Room ID: $($room.id), Type: $($room.type)"
}
