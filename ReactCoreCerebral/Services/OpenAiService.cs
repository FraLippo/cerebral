using Microsoft.Extensions.Configuration;
using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace ReactCoreCerebral.Services
{
    public class OpenAiService
    {
        private readonly HttpClient _httpClient;
        private readonly string _apiKey;
        private readonly string _model;

        public OpenAiService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _apiKey = configuration["OpenAI:ApiKey"]; // Ajoute ta clé dans appsettings.json ou secrets
            _model = "gpt-6-luna";
        }

        public async Task<string> EnvoyerMessageAsync(string message)
        {
            var requestData = new
            {
                model = _model,
                messages = new[]
                {
                    new { role = "user", content = message }
                },
                max_completion_tokens = 500
            };

            var requestJson = JsonSerializer.Serialize(requestData);

            using var requestContent = new StringContent(
                requestJson, Encoding.UTF8, "application/json");

            using var request = new HttpRequestMessage(
                HttpMethod.Post,
                "https://api.openai.com/v1/chat/completions");

            request.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", _apiKey);

            request.Content = requestContent;

            using var response = await _httpClient.SendAsync(request);

            // Lire le contenu AVANT de vérifier le statut
            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    $"OpenAI : {(int)response.StatusCode} - {responseString}");
            }

            using var doc = JsonDocument.Parse(responseString);

            return doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString() ?? string.Empty;
        }
    }
}