//file: controller/LogoController
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text;

namespace LogoGenius.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LogoController : ControllerBase
    {
        private readonly HttpClient _httpClient;
        private readonly string _pythonServiceUrl = "http://localhost:8000";

        public LogoController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient();
            _httpClient.Timeout = TimeSpan.FromSeconds(30);
        }

        [HttpPost("search")]
        public async Task<IActionResult> SearchLogos([FromBody] SearchRequest request)
        {
            try
            {
                var json = JsonSerializer.Serialize(request);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync($"{_pythonServiceUrl}/search_by_text", content);

                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadAsStringAsync();
                    return Ok(result); // Return as string to preserve structure
                }
                else
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    return StatusCode((int)response.StatusCode, $"AI Service error: {errorContent}");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateLogo([FromBody] GenerateRequest request)
        {
            try
            {
                var json = JsonSerializer.Serialize(request);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync($"{_pythonServiceUrl}/generate_logo", content);

                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadAsStringAsync();
                    return Ok(result);
                }
                else
                {
                    var errorContent = await response.Content.ReadAsStringAsync();
                    return StatusCode((int)response.StatusCode, $"Generation error: {errorContent}");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpPost("edit")]
        public async Task<IActionResult> EditLogo([FromBody] EditLogoRequest request)
        {
            try
            {
                var json = JsonSerializer.Serialize(request);
                var content = new StringContent(json, Encoding.UTF8, "application/json");

                var response = await _httpClient.PostAsync($"{_pythonServiceUrl}/edit_logo", content);

                if (response.IsSuccessStatusCode)
                {
                    var result = await response.Content.ReadAsStringAsync();
                    return Ok(result);
                }
                else
                {
                    return StatusCode(500, "Error editing logo");
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Internal server error: {ex.Message}");
            }
        }

        [HttpGet("health")]
        public async Task<IActionResult> HealthCheck()
        {
            try
            {
                var response = await _httpClient.GetAsync($"{_pythonServiceUrl}/health");
                if (response.IsSuccessStatusCode)
                {
                    var aiHealth = await response.Content.ReadAsStringAsync();
                    return Ok(new { 
                        status = "healthy", 
                        dotnet_backend = "running",
                        ai_service = "connected",
                        ai_status = aiHealth,
                        timestamp = DateTime.UtcNow 
                    });
                }
                else
                {
                    return Ok(new { 
                        status = "degraded", 
                        dotnet_backend = "running",
                        ai_service = "unavailable",
                        timestamp = DateTime.UtcNow 
                    });
                }
            }
            catch (Exception ex)
            {
                return Ok(new { 
                    status = "degraded", 
                    dotnet_backend = "running",
                    ai_service = $"error: {ex.Message}",
                    timestamp = DateTime.UtcNow 
                });
            }
        }
    }

    public class SearchRequest
    {
        public string Query { get; set; } = string.Empty;
        public int NumResults { get; set; } = 12;
    }

    public class GenerateRequest
    {
        public string Prompt { get; set; } = string.Empty;
        public int Width { get; set; } = 512;
        public int Height { get; set; } = 512;
        public int Steps { get; set; } = 20;
    }

    public class EditLogoRequest
    {
        public string ImageData { get; set; } = string.Empty;
        public Dictionary<string, object> Operations { get; set; } = new Dictionary<string, object>();
    }
}