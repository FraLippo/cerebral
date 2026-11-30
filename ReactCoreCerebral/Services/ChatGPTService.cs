using Azure.Core;
using CerebralCore.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using ReactCoreCerebral.Controllers;
using ReactCoreCerebral.Donnees;
using ReactCoreCerebral.Models;
using System;
using System.Collections.Generic;
using System.Diagnostics.Metrics;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using static System.Net.Mime.MediaTypeNames;

namespace ReactCoreCerebral.Services
{
    public class ChatGPTService
    {

        private readonly OpenAiService _openAiService;
        private readonly TableauContext _dbTableau;

        public ChatGPTService(OpenAiService openAiService, TableauContext dbTableau)
        {
            _openAiService = openAiService;
            _dbTableau = dbTableau;
        }
      



public async Task<string> ObtenirResultatGpt(string prenom, int scoreTotal, Dictionary<string, int> classements)
        {
      
                var requeteGpt = PreparerRequeteGpt(classements, prenom);
                var reponseGpt = await EnvoyerMessage(requeteGpt, prenom, scoreTotal);
                return reponseGpt;
       
        }
        private static string PreparerRequeteGpt(Dictionary<string, int> resultatCategorie, string prenom)
        {
            prenom = Regex.Replace(prenom, @"@\d+", "");
            return $@"
Voici les résultats d'un test cognitif standardisé.
Les scores sont indexés sur une moyenne de 100 :
- 100 correspond à un très bon niveau
- un score supérieur à 100 indique une performance exceptionnelle
- un score de 50 est une performance satisfaisante

Résultats :
Mémoire : {resultatCategorie.GetValueOrDefault("m")}
Calcul : {resultatCategorie.GetValueOrDefault("c")}
Logique : {resultatCategorie.GetValueOrDefault("p")}
Vocabulaire : {resultatCategorie.GetValueOrDefault("l")}
Concentration : {resultatCategorie.GetValueOrDefault("r")}
Culture générale : {resultatCategorie.GetValueOrDefault("d")}

Consignes :
1. Analyse le profil cognitif de manière objective et structurée.
2. Décris les environnements ou situations dans lesquels ce profil peut être à l'aise.
3. Propose des domaines d'étude ou de formation pouvant correspondre au profil cognitif observé.

Ton :
- Dynamique, accessible et stimulant.
- Bienveillant sans flatterie excessive.
- Direct, naturel et personnalisé.
- Éviter les formulations scolaires, les généralités et les compliments artificiels.
- Dresser un portrait intéressant et personnalisé du joueur
- Analyse directe des forces et faiblesses

Contraintes importantes :
- Utilise le tutoiement et le prénom {prenom} dans tes réponses
- Réponds uniquement en HTML (sans <html>, <body> ni CSS)
- Réponse STRICTEMENT limitée à 500 caractères maximum
- Sois extrêmement concis
";
        }
        public async Task<string> EnvoyerMessage(string requete, string prenom, int scoreTotal)
        {
            var reponse = "";
            bool maj = false;

            var resultatUser = await _dbTableau.ReponseIA.FirstOrDefaultAsync(x => x.IdUser == prenom);

            if (resultatUser == null)
            {
                resultatUser = new ReponseIA() { Date = DateTime.Now, IdUser = prenom, Score = scoreTotal };
                maj = true;
                _dbTableau.Add(resultatUser);
            }
            else
            {
                var change = false;
                var dj = DateTime.Now;
                bool moisDifferents = dj.Month != resultatUser.Date.Month || dj.Year != resultatUser.Date.Year;
                if (moisDifferents)
                {
                    change = true;
                }
                if (scoreTotal > resultatUser.Score + 500 & !moisDifferents)
                {
                    change = true;
                }
             
                if (change)
                {
                    resultatUser.Date = DateTime.Now;
                    resultatUser.Score = scoreTotal;
                    maj = true;
                }
                else
                {
                    reponse = resultatUser.TexteIA;
                }
            }

            if (maj)
            {
                reponse = await _openAiService.EnvoyerMessageAsync(requete);
                resultatUser.TexteIA = reponse;
            }
            await _dbTableau.SaveChangesAsync();
            return reponse;

        }
    }

}
