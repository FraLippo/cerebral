import React from 'react';
import { HTML5Backend } from 'react-dnd-html5-backend'
import { TouchBackend } from 'react-dnd-touch-backend'
import { Helmet } from 'react-helmet';
import { DndProvider, TouchTransition, MouseTransition } from 'react-dnd-multi-backend'
import { message } from 'antd';

import { Game } from './Game.js';
import '../../../style/vitesse.css';
import { useMemo, useState, useEffect } from 'react';
import { Board } from './Board.jsx';
import { Ingredients } from './Ingredients.jsx';
import CompteRebours from '../commun/CompteRebours';
import Resultat from '../commun/Resultat.jsx';

export const NOMBRE_COMMANDES = 4;
const BONUS_FIN_PARTIE = 50;

const HTML5toTouch = {
    backends: [
      {
        id: 'html5',
        backend: HTML5Backend,
        transition: MouseTransition,
      },
      {
        id: 'touch',
        backend: TouchBackend,
        options: {enableMouseEvents: true},
        preview: true,
        transition: TouchTransition,
      },
    ],
  }

export default function JeuBurger() {
    const game = useMemo(() => {
        const nouvellePartie = new Game();
        nouvellePartie.creerJeu();
        return nouvellePartie;
    }, []);
    const [commande, setCommande] = useState(() => game.preparerCommande());
    const [finJeu, setFinJeu] = useState(false); 
    const [score, setScore] = useState(0); 
    const [commandesTerminees, setCommandesTerminees] = useState(0);
    const [commandeEnCours, setCommandeEnCours] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const margeEcran = document.querySelector('.margeEcran');
        if (margeEcran) { margeEcran.scrollTop = 0; }
    }, []);
   
    function finTimer()
    {
        setFinJeu(true);
    
        setScore(game.score);
    }

    function terminerCommande() {
        if (commandeEnCours) {
            return;
        }

        setCommandeEnCours(true);
        const correcte = game.verifierResultat();
        const afficherCommandeSuivante = () => {
            const totalCommandesTerminees = commandesTerminees + 1;
            setCommandesTerminees(totalCommandesTerminees);

            if (totalCommandesTerminees === NOMBRE_COMMANDES) {
                setScore(game.score + BONUS_FIN_PARTIE);
                setFinJeu(true);
                return;
            }

            setCommande(game.reset());
            setCommandeEnCours(false);
        };

        if (correcte) {
            message.success('Commande réussie ! Le client est ravi.', 1.5, afficherCommandeSuivante);
        } else {
            message.error(
                'Le client est mécontent : le burger ne correspond pas à la recette.',
                1.5,
                () => {
                    setCommande(game.nouvelEssai());
                    setCommandeEnCours(false);
                }
            );
        }
    }

    const nombreRangees = game.elementPositions.length / 3;
    const containerStyle = {
        width: 'min(360px, 600px)',
        height: `${nombreRangees * 46}px`,
        margin: '10px 0px'
    };
  
    return (
        <React.Fragment> 
               <Helmet>
                <title>Préparer des burgers</title>
                <meta name="description" content="Un jeu simple et amusant pour entrainer son cerveau en concevant des burgers ! " />
            </Helmet>
        {finJeu ? <Resultat score={score} typeExo='vitesseburger'></Resultat> :
         <React.Fragment>
        <div className="jeuBurger">
            <div className="plateauBurger">
            <DndProvider options={HTML5toTouch}>
            <div style={containerStyle}>
                <Board key={commande.id} game={game} />
            </div>
            </DndProvider>
            </div>

          <div className="msgBurger">
           
            <Ingredients commande={commande} />
            <button
                type="button"
                className="boutonCommande"
                onClick={terminerCommande}
                disabled={commandeEnCours}
            >
                Commande terminée
            </button>
             <p className="consigneBurger">Glisse les ingrédients dans la colonne centrale, du pain bas vers le pain haut, puis termine la commande.</p>
            <p className="compteurCommandes" aria-live="polite">
                Commandes terminées : {commandesTerminees} / {NOMBRE_COMMANDES}
            </p>
            <div className="centre marge10"><CompteRebours temps={60} finTimer={finTimer}></CompteRebours></div>
            </div>
        </div> </React.Fragment>}</React.Fragment>
    )
}