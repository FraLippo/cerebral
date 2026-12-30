

function verifierStatus(status) {
    if (status === 401) {
        alert("Désolé, vous devez être authentifié pour accèder à cette page.")
        window.location.href = "/";
        return false;
    }
    if (status === 403 || status === 404) {
        alert("Désolé, vous n'avez plus accès à cette page.")
        window.location.href = "/";
        return false;
    }
    return true;
}


function nomType(type) {

    switch (type) {
        case "vitessecouleur":
            return "Reconnaissance des couleurs";
        case "vitessesolitaire":
            return "La tuile solitaire";
        case "vitesseordre":
            return "Les nombres en ordre";
        case "vitesseintrus":
            return "Supprimer les images différentes";
        case "vitessepaire":
            return "Se souvenir de l'image précedente";
        case "vitessecalcul":
            return "La grille de calcul mental";
        case "vitesseoperation":
            return "Les 4 opérations";
        case "vitessechemin":
            return "Retrouver son chemin";
        case "vitesseburger":
            return "Préparer des burgers";
        case "vitesselettres":
            return "Lettres manquantes";
        case "vitessenotes":
            return "L'oreille musicale";
        case "vitessememoire":
            return "Se souvenir des cercles";
        case "vitesseecrire":
            return "La dactylographie";
        case "vitessezoo":
            return "Le zoo";
        case "vitessetresor":
            return "La chasse au trésor";
        case "vitesseaddition":
            return "L'addition XOR";
        case "vitesseforme":
            return "Mémoire des formes";
        case "vitessematch":
            return "Former des paires";
        case "vitesserecensement":
            return "Le recensement";
        case "vitessepanneauroutier":
            return "Le code de la route";
        case "vitessecercle":
            return "Les cercles de mots";
        case "vitessenombre":
            return "Mémoire des nombres";
        case "vitessememory":
            return "Memory";
        case "vitessetresse":
            return "Jeu du peintre";
        case "vitesseboogle":
            return "Le boogle";
        case "vitessearithmetique":
            return "Les nombres en désordre";
        case "vitessecomplet":
            return "Pièce puzzle";
        case "vitessetaquin":
            return "Le taquin";
        case "vitessemonnaie":
            return "La monnaie";
        case "vitessebonneteau":
            return "Le bonneteau";
        case "vitessefusee":
            return "La fusée";
        case "vitessechasse":
            return "La chasse des mots";
        case "vitessebataille":
            return "La bataille navale";
        case "vitessealz":
            return "Mémoire longue";
        case "vitesselangue":
            return "La politesse";
        case "vitessecoupe":
            return "Les mots coupés";
        case "vitessebinero":
            return "Binero";
        case "vitessemotus":
            return "Motus";
        case "vitessemah":
            return "Mahjong solitaire";
        case "vitessefraction":
            return "Les fractions";
        case "vitessemulti":
            return "Multitâche";
        case "vitesseloup":
            return "Attrape le loup";
        case "vitessecompte":
            return "Le compte est bon";
        case "vitesseculture":
            return "QCM culture générale";
        case "vitessetetris":
            return "Tetris Musée";
        case "vitessedessin":
            return "Lignes brisées";
        case "vitesseintervalle":
            return "L'oreille absolue";
        case "vitessebrique":
            return "Le mur de lettres";
        case "vitessewisconsin":
            return "Le Wisconsin Test";
        case "vitessemastermind":
            return "Mastermind";
        case "vitessemacon":
            return "Bouche-trou";
        default:
            return "";
    }
}


let tabJeu = ["vitesseaddition", "vitesseburger", "vitessecouleur", "vitessesolitaire", "vitesseordre", "vitesseintrus", "vitesserecensement"
    , "vitessematch", "vitessecomplet", "vitessebonneteau", "vitessebinero", "vitessemah", "vitessemulti", "vitessewisconsin",
    "vitessecercle", "vitesselettres", "vitesseboogle", "vitessechasse", "vitessecoupe", "vitessemotus", "vitessebrique",
    "vitessechemin", "vitessetresor", "vitessetresse", "vitessetaquin", "vitessefusee", "vitessebataille", 'vitessemastermind', 'vitessemacon',
    "vitesseoperation", "vitessecalcul", "vitessearithmetique", "vitessemonnaie", "vitessefraction", "vitessecompte",
    "vitesseecrire", "vitessenotes", "vitessepanneauroutier", "vitesselangue", "vitesseculture", "vitessetetris", "vitesseintervalle",
    "vitessememoire", "vitesseforme", "vitessenombre", "vitessememory", "vitessepaire", "vitessealz", "vitesseloup", "vitessedessin"]

let typeJeu = ['r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'p', 'c', 'c', 'c', 'c', 'c', 'c', 'd', 'd', 'd', 'd', 'd', 'd', 'd', 'm', 'm', 'm', 'm', 'm', 'm', 'm', 'm']

let tabCategorie = ["test-memoire", "test-concentration", "test-calcul", "test-lettres", "test-culture", "test-planification"]
let tabCategorie2 = ["mémoire", "concentration", "calcul", "vocabulaire", "culture", "logique"]



function lienVersCategorie(nomJeu, utilisation) {
    let categorie = [];
    let type = '';

    if (utilisation === 'lien') {
        categorie = tabCategorie;
        let index = tabJeu.findIndex(x => x === nomJeu);
        type = typeJeu[index];
    }
    else {
        categorie = tabCategorie2;
        type = nomJeu;
    }


    switch (type) {
        case 'm':
            return categorie[0];
        case 'r':
            return categorie[1];
        case 'c':
            return categorie[2];
        case 'l':
            return categorie[3];
        case 'd':
            return categorie[4];
        case 'p':
            return categorie[5];
    }
}

function lienAutresJeux(jeu) {

    let index = tabJeu.findIndex(x => x === jeu);
    let tabListeJeux = [];
    let type = '';
    if (index !== -1) {
        type = typeJeu[index];
        for (let i = 0; i < tabJeu.length; i++) {
            if (typeJeu[i] === type) {
                tabListeJeux.push({ lien: tabJeu[i], nom: nomType(tabJeu[i]) });
            }

        }
    }

    return { groupe: type === 'm' ? 'Mémoire' : type === 'l' ? 'Lettres et mots' : type === 'c' ? 'Calcul' : 'Réflexion', tabListeJeux }
}


function obtenirInfoCategorie(categorie) {

    if (categorie === 'm') {

        return {
            max: 620,
            message: 'Votre capacité de mémorisation est '
        }
    } else if (categorie === 'l') {
        return {
            max: 680,
            message: 'Votre aptitude verbale est '
        }
    }
    else if (categorie === 'p') {
        return {
            max: 710,
            message: 'Votre aptitude en logique est '
        }

    }
    else if (categorie === 'c') {
        return {
            max: 500,
            message: 'Votre capacité de calcul est '
        }

    }
    else if (categorie === 'r') {
        return {
            max: 1030,
            message: 'Votre capacité de concentration est '
        }

    }
    else if (categorie === 'd') {
        return {
            max: 700,
            message: 'Votre aptitude culturelle est '
        }

    }
}

const messagesResultat = {
    m: [
        "Vos résultats en mémorisation ne sont pas encore disponibles. Jouez quelques parties pour découvrir les différents défis proposés.",
        "La mémorisation demande encore un peu de pratique. Entraînez-vous à retenir des informations et à les retrouver au bon moment.",
        "Vous commencez à prendre vos repères. Avec un peu de régularité, vous pourrez retenir davantage d'informations et les retrouver plus facilement.",
        "Vous obtenez des résultats encourageants en mémorisation. Vous parvenez déjà à retenir de nombreuses informations. Continuez à vous entraîner pour progresser.",
        "Vous avez une bonne mémoire et savez retenir de nombreuses informations. Continuez à varier les exercices pour entretenir cette aptitude.",
        "Excellent résultat ! Vous faites preuve d'une très bonne capacité à retenir et retrouver des informations. Vous êtes particulièrement à l'aise dans cet exercice.",
        "Félicitations ! Vous obtenez le score maximal. Votre mémoire vous permet de retenir et de retrouver toutes les informations demandées. Un sans-faute !"
    ],
    r: [
        "Vos résultats en concentration ne sont pas encore disponibles. Jouez quelques parties pour découvrir les différents défis proposés.",
        "Rester attentif jusqu'au bout n'est pas toujours facile. Entraînez-vous à observer les détails et à ne pas vous laisser distraire.",
        "Vous commencez à mieux repérer les informations importantes. Continuez à vous exercer pour gagner en attention et en précision.",
        "Vous obtenez des résultats encourageants. Vous savez déjà rester attentif et repérer de nombreux détails. Poursuivez vos efforts !",
        "Vous faites preuve d'une bonne attention. Vous savez observer, repérer les détails et rester concentré sur votre objectif.",
        "Excellent résultat ! Votre attention et votre précision vous permettent de réussir la plupart des défis proposés.",
        "Félicitations ! Vous obtenez le score maximal. Vous avez repéré tous les éléments demandés sans vous laisser distraire. Un sans-faute !"
    ],
    c: [
        "Vos résultats en calcul mental ne sont pas encore disponibles. Jouez quelques parties pour découvrir les différents défis proposés.",
        "Le calcul mental demande encore un peu d'entraînement. Prenez le temps de réfléchir aux opérations et de vérifier vos réponses.",
        "Vous commencez à trouver vos repères dans les calculs. En vous exerçant régulièrement, vous gagnerez en aisance et en rapidité.",
        "Vous obtenez des résultats encourageants. Vous savez résoudre de nombreuses opérations et choisir les bonnes méthodes de calcul.",
        "Vous êtes plutôt à l'aise avec les nombres. Vos résultats montrent que vous savez effectuer des calculs et trouver les bonnes réponses.",
        "Excellent résultat ! Vous maîtrisez très bien les exercices de calcul mental et savez résoudre rapidement les opérations proposées.",
        "Félicitations ! Vous obtenez le score maximal. Toutes les opérations ont été résolues correctement. Les chiffres ne vous font pas peur !"
    ],
  
l: [
    "Vos résultats dans les jeux de lettres ne sont pas encore disponibles. Jouez quelques parties pour découvrir les différents défis proposés.",
    "Les jeux de lettres demandent encore un peu de pratique. Entraînez-vous à retrouver, assembler et reconnaître les mots.",
    "Vous commencez à prendre vos repères. Continuez à chercher des mots, à repérer les lettres et à explorer les possibilités de la langue.",
    "Vous obtenez des résultats encourageants. Vous savez déjà retrouver des mots, identifier des combinaisons de lettres et résoudre plusieurs défis.",
    "Vous êtes à l'aise avec les jeux de lettres. Vous savez repérer les bonnes associations, retrouver des mots et faire preuve d'ingéniosité.",
    "Excellent résultat ! Vous faites preuve d'une très bonne maîtrise des jeux de lettres. Votre sens de l'observation et votre connaissance des mots vous permettent de relever de nombreux défis.",
    "Félicitations ! Vous obtenez le score maximal. Les lettres, les associations et les mots n'ont presque plus de secrets pour vous !"
],

    
d: [
    "Vos résultats dans ces exercices ne sont pas encore disponibles. Jouez quelques parties pour découvrir les différents défis proposés.",
    "Vous avez encore de nombreuses découvertes à faire ! Entraînez-vous à reconnaître les sons, les images, les langues et à mobiliser vos connaissances.",
    "Vous commencez à prendre vos repères dans des domaines variés. Continuez à explorer, observer, écouter et apprendre pour progresser.",
    "Vous obtenez des résultats encourageants dans des exercices variés. Vous savez déjà mobiliser vos connaissances, reconnaître certains sons et images et relever des défis de rapidité.",
    "Vous êtes à l'aise dans plusieurs domaines. Votre curiosité et vos connaissances vous aident à réussir des exercices faisant appel à l'écoute, à l'observation et à la rapidité.",
    "Excellent résultat ! Vous faites preuve d'une belle polyvalence. Vous savez mobiliser vos connaissances, reconnaître des sons et des images et relever des défis variés avec aisance.",
    "Félicitations ! Vous obtenez le score maximal. Vous avez brillamment réussi des défis très variés, de la reconnaissance des sons à la culture générale, en passant par les langues et la rapidité d'exécution."
],

    p: [
        "Vos résultats en logique ne sont pas encore disponibles. Jouez quelques parties pour les différents défis proposés..",
        "Les exercices de logique demandent encore un peu de pratique. Prenez le temps d'analyser les indices et de comprendre les mécanismes.",
        "Vous commencez à mieux repérer les indices et les liens entre les éléments. Continuez à exercer votre raisonnement.",
        "Vous obtenez des résultats encourageants. Vous savez analyser les situations et trouver des solutions à de nombreux problèmes.",
        "Vous avez un bon sens logique. Vous savez identifier les indices importants et construire des raisonnements cohérents.",
        "Excellent résultat ! Vous faites preuve d'une très bonne capacité de raisonnement et savez résoudre efficacement les problèmes proposés.",
        "Félicitations ! Vous obtenez le score maximal. Tous les problèmes ont été résolus avec succès. Votre logique est redoutable !"
    ],
    autre: [
        "Vos résultats dans les jeux cognitifs ne sont pas encore disponibles. Jouez quelques parties pour découvrir votre profil.",
        "Vous avez encore de nombreuses occasions de progresser. Entraînez-vous à travers différents jeux pour solliciter votre attention, votre mémoire et votre raisonnement.",
        "Vous commencez à prendre vos repères dans les différents exercices. Continuez à varier les défis pour développer vos habitudes de réflexion.",
        "Vous obtenez des résultats encourageants dans les jeux cognitifs. Vous progressez dans plusieurs types d'exercices. Poursuivez vos efforts !",
        "Vous êtes à l'aise dans de nombreux exercices. Votre attention, votre mémoire et votre capacité de raisonnement sont régulièrement sollicitées.",
        "Excellent résultat ! Vous réussissez avec aisance de nombreux défis faisant appel à différentes capacités cognitives.",
        "Félicitations ! Vous obtenez le score maximal. Vous avez relevé tous les défis avec succès. Un très beau parcours !"
    ]
};

function creerMsgResultat(pourcentage, categorie) {
    const resultat = Number(pourcentage);
    const messages = messagesResultat[categorie] || messagesResultat.autre;

    if (!Number.isFinite(resultat)) return messages[0];
    if (resultat <= 0) return messages[0];
      if (resultat <= 10) return messages[1];
    if (resultat < 25) return messages[2];
    if (resultat < 50) return messages[3];
    if (resultat < 75) return messages[4];
    if (resultat < 100) return messages[5];

    return messages[6];
}
export { verifierStatus, nomType, tabJeu, lienAutresJeux, typeJeu, lienVersCategorie, obtenirInfoCategorie, creerMsgResultat };