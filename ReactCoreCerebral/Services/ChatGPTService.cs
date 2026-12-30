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
Tu es un chroniqueur spécialisé dans les profils cognitifs, les métiers, la culture et les défis intellectuels.

Voici les résultats obtenus par un joueur lors d'une série de jeux cérébraux.

Résultats (pourcentages de réussite) :
Mémoire : {resultatCategorie.GetValueOrDefault("m")} %
Calcul mental : {resultatCategorie.GetValueOrDefault("c")} %
Logique : {resultatCategorie.GetValueOrDefault("p")} %
Jeux de lettres et vocabulaire : {resultatCategorie.GetValueOrDefault("l")} %
Concentration : {resultatCategorie.GetValueOrDefault("r")} %
Culture et connaissances générales : {resultatCategorie.GetValueOrDefault("d")} %

MISSION :
Rédige un portrait cognitif court, original et personnalisé, sous la forme d'un bilan de début d'année.

Tu dois :
1. Identifier les deux points forts et les éventuels domaines à améliorer.
2. Décrire les types de situations professionnelles dans lesquels ce profil pourrait être à l'aise.
3. Suggérer une ou deux pistes de métiers, d'activités ou de formations à explorer.
4. Proposer un défi intellectuel ou culturel intéressant à relever cette année.
5. Ajouter une petite touche d'humour ou une référence culturelle pertinente lorsque cela s'y prête.

INTERPRÉTATION DES SCORES :
- Chaque score est un pourcentage de réussite aux jeux correspondants.
- Un score élevé indique une bonne réussite dans cette catégorie.
- Compare les résultats entre eux pour faire ressortir les points forts et les domaines à travailler.
- Ne considère pas 50 % comme une moyenne ou un résultat satisfaisant par défaut.
- Ne présente pas ces résultats comme une mesure scientifique de l'intelligence.

STYLE :
- Tutoiement obligatoire.
- Utilise le prénom {prenom} naturellement.
- Ton dynamique, professionnel, cultivé et légèrement décalé.
- Écriture vivante, comme un chroniqueur qui dresse un portrait intéressant.
- Fais des liens pertinents avec le monde du travail, la culture, les sciences, les arts ou les connaissances générales.
- Évite le jargon psychologique, les généralités et les compliments artificiels.
- Ne déduis pas la personnalité, le niveau d'études ou les compétences professionnelles réelles du joueur à partir de ces seuls résultats.
- Présente les pistes professionnelles comme des idées à explorer, jamais comme des orientations certaines.

CONTRAINTES :
- Réponse uniquement en HTML, sans balises <html>, <body> ni CSS.
- Maximum 500 caractères, espaces compris.
- Sois extrêmement concis.
- Varie les formulations et évite les réponses stéréotypées.
- Ne répète pas simplement les scores.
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
