$ErrorActionPreference = "Stop"
$baseUrl = "http://localhost:9090/api/v1"

Write-Host "=== Verifying BEFA Press Analytics (Attempt 2) ==="

# 1. Login
Write-Host "[1] Logging in..."
try {
    $body = @{ 
        email = "admin@befapress.com"
        password = "Admin@123" 
    } | ConvertTo-Json
    
    $loginRes = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $body -ContentType "application/json"
    $token = $loginRes.token
    Write-Host "Login Successful. Token obtained."
} catch {
    Write-Host "Login Failed: $_"
    exit 1
}

$headers = @{ Authorization = "Bearer $token" }

# 2. Get News
Write-Host "[2] Fetching a News Article..."
try {
    $newsRes = Invoke-RestMethod -Uri "$baseUrl/news?size=1" -Method Get
    if ($newsRes.content.Count -eq 0) {
        Write-Host "No news articles found."
        exit 1
    }
    $article = $newsRes.content[0]
    $articleId = $article.id
    Write-Host "Target Article: ID=$articleId, Title='$($article.title)'"
} catch {
    Write-Host "Fetch News Failed: $_"
    exit 1
}

# 3. Simulate Hits
Write-Host "[3] Simulating 5 hits..."
for ($i=1; $i -le 5; $i++) {
    $hit = @{
        entityType = "NEWS"
        entityId = $articleId
        sessionId = "verify-ps-session-retry-$i-$(Get-Random)"
        language = "en"
    } | ConvertTo-Json -Depth 2
    
    try {
        Invoke-RestMethod -Uri "$baseUrl/analytics/track" -Method Post -Headers $headers -Body $hit -ContentType "application/json"
    } catch {
         Write-Host "Hit $i Failed: $_"
    }
}
Write-Host "Hits sent."

# 4. Verify Dashboard
Write-Host "[4] Verifying Dashboard Top Articles..."
try {
    # Adding Start-Sleep to ensure DB write consistency if async (though it's usually sync)
    Start-Sleep -Seconds 2
    
    $topRes = Invoke-RestMethod -Uri "$baseUrl/analytics/top-articles?period=today" -Method Get -Headers $headers
    
    $found = $false
    foreach ($item in $topRes) {
        if ($item.id -eq $articleId) {
            Write-Host "SUCCESS! Article found in Analytics."
            Write-Host " - Title: $($item.title)"
            Write-Host " - Views: $($item.views)"
            Write-Host " - Date: $($item.publishedAt)"
            $found = $true
            break
        }
    }
    
    if (-not $found) {
        Write-Host "FAILURE: Article NOT found in Top Articles list."
        Write-Host "Current List Count: $($topRes.Count)"
        if ($topRes.Count -gt 0) {
             $topRes | Select-Object id, title, views, publishedAt | Format-Table
        } else {
             Write-Host "List is empty."
        }
    }
} catch {
    Write-Host "Verify Dashboard Failed: $_"
    # Print more detail if possible
    if ($_.Exception.Response) {
        $reader = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
        $respBody = $reader.ReadToEnd()
        Write-Host "Error Body: $respBody"
    }
    exit 1
}
