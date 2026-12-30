import { Component } from 'react';
import Logique from './Logique';
import Grille from './Grille';
import '../../../style/vitesse.css';
import { Helmet } from 'react-helmet';
import Resultat from '../commun/Resultat';
import Direction from './Direction';
import { message } from 'antd';
import CompteRebours from '../commun/CompteRebours';

const TAILLE_ILE = 7;
const NOMBRE_NIVEAUX = 5;
const BONUS_FIN_PARTIE = 50;
const NOMBRE_PALMIERS = 5;
const REPERES_DEPART = [
    { emoji: '⛰️', formule: 'de la montagne' },
    { emoji: '❌', formule: 'de la croix' },
    { emoji: '🏴‍☠️', formule: 'du drapeau pirate' }
];

export default class JeuChemin extends Component {
    constructor() {
        super();
        this.etape = 0;
        const jeu = Logique.constuireParcours(this.etape, this.etape >= 2);
        const repere = this.choisirRepereDepart();
        this.tabParcours = jeu.tabCase;
        this.last = this.tabParcours[this.tabParcours.length - 1];
        this.taille = TAILLE_ILE;
        this.fin = false;
        this.state = {
            tabIle: this.creerIle(this.tabParcours[0], repere, jeu),
            tabDep: jeu.tabDep,
            tabDepPalmier: jeu.tabDepPalmier || [],
            tabDepSansPalmier: jeu.tabDepSansPalmier || [],
            conditionnelle: jeu.conditionnelle,
            departFormule: repere.formule,
            finJeu: false,
            etape: this.etape + 1,
            afficheTresor: false,
            score: 0
        };
    }

    componentDidMount() {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const margeEcran = document.querySelector('.margeEcran');
        if (margeEcran) { margeEcran.scrollTop = 0; }
    }

    choisirRepereDepart() {
        return REPERES_DEPART[Math.floor(Math.random() * REPERES_DEPART.length)];
    }

    creerIle(positionDepart, repereDepart, jeu) {
        const ile = new Array(TAILLE_ILE * TAILLE_ILE).fill('');
        const positionsOccupees = new Set([positionDepart]);
        const casesParcours = new Set([
            ...jeu.tabCase,
            ...(jeu.tabCasePalmier || []),
            ...(jeu.tabCaseSansPalmier || [])
        ]);
        const casesVoisines = jeu.tabCasesPalmiersVoisines || [];
        const casesReserveesRepere = new Set([
            ...casesParcours,
            ...casesVoisines,
            ...(jeu.caseDecision === undefined ? [] : [jeu.caseDecision])
        ]);
        ile[positionDepart] = repereDepart.emoji;

        const positionLibre = (casesInterdites) => {
            const positionsDisponibles = ile
                .map((_, index) => index)
                .filter(index => !positionsOccupees.has(index) && !casesInterdites.has(index));
            if (positionsDisponibles.length === 0) {
                throw new Error("Impossible de placer les éléments sur l'île.");
            }
            const position = positionsDisponibles[Math.floor(Math.random() * positionsDisponibles.length)];
            positionsOccupees.add(position);
            return position;
        };

        REPERES_DEPART.filter(repere => repere !== repereDepart).forEach((repere) => {
            ile[positionLibre(casesReserveesRepere)] = repere.emoji;
        });

        let nombrePalmiers = 0;
        if (jeu.conditionnelle) {
            ile[jeu.caseDecision] = jeu.palmierAuCarrefour ? '🌴' : '';
            positionsOccupees.add(jeu.caseDecision);
            if (jeu.palmierAuCarrefour) {
                nombrePalmiers++;
            }
            casesVoisines.forEach((position) => {
                ile[position] = '🌴';
                positionsOccupees.add(position);
                nombrePalmiers++;
            });
        }

        while (nombrePalmiers < NOMBRE_PALMIERS) {
            ile[positionLibre(casesParcours)] = '🌴';
            nombrePalmiers++;
        }

        return ile;
    }

    init = () => {
        const jeu = Logique.constuireParcours(this.etape, this.etape >= 2);
        const repere = this.choisirRepereDepart();
        this.tabParcours = jeu.tabCase;
        this.last = this.tabParcours[this.tabParcours.length - 1];
        this.fin = false;
        this.setState({
            tabIle: this.creerIle(this.tabParcours[0], repere, jeu),
            tabDep: jeu.tabDep,
            tabDepPalmier: jeu.tabDepPalmier || [],
            tabDepSansPalmier: jeu.tabDepSansPalmier || [],
            conditionnelle: jeu.conditionnelle,
            departFormule: repere.formule,
            finJeu: false,
            etape: Math.min(this.etape + 1, NOMBRE_NIVEAUX),
            afficheTresor: false
        });
    }

    clic = (id) => {
        if (this.fin || this.state.finJeu) return;
        this.fin = true;

        if (this.last === id) {
            const score = this.state.score + 15;
            if (this.state.etape === NOMBRE_NIVEAUX) {
                this.setState({
                    afficheTresor: true,
                    score: score + BONUS_FIN_PARTIE
                });
                message.success(`Dernier trésor découvert ! Bonus de ${BONUS_FIN_PARTIE} points`, 1, () => {
                    this.setState({ finJeu: true });
                });
                return;
            }

            this.etape++;
            message.success('Trésor découvert ! +5 points', .7, this.init);
            this.setState({
                afficheTresor: true,
                score
            });
        }
        else {
            this.setState({ afficheTresor: true });
            message.error("Ce n'est pas la bonne case", 1.2, this.init);
        }
    }

    finTimer = () => {
        this.fin = true;
        this.setState({ finJeu: true });
    }

    render() {
        const instruction = this.state.conditionnelle
            ? `À partir ${this.state.departFormule}, suis les flèches jusqu'à la case à observer.`
            : `À partir ${this.state.departFormule}, suis les flèches pour trouver le trésor.`;

        return <>
            <Helmet>
                <title>L'île aux trésors</title>
                <meta name="description" content="Repère le point de départ sur une île, suis les flèches et retrouve la case qui cache le trésor." />
            </Helmet>
            {this.state.finJeu ?
                <Resultat score={this.state.score} typeExo='vitessechemin'></Resultat> :
                <div className="ileTresorFond"><main className="ileTresorJeu">

                    <div className="ileTresorDisposition">
                        <section className="ileTresorPlateau" aria-label="Carte de l'île">
                            <Grille
                                tabIle={this.state.tabIle}
                                taille={this.taille}
                                afficheTresor={this.state.afficheTresor}
                                tresor={this.last}
                                clic={this.clic}
                            />
                            <div className="ileTresorCarte">
                                <div className="ileTresorIndice">
                                    <span className="ileTresorCarteTitre">Carte au trésor</span>
                                    <p>{instruction}</p>
                                </div>
                                <div className="ileTresorDirections" aria-label="Suite de directions">
                                    <Direction tabDep={this.state.tabDep}></Direction>
                                </div>
                                {this.state.conditionnelle && (
                                    <div className="ileTresorBranches">
                                        <section className="ileTresorBranche">
                                            <p>Si la case contient un palmier, continue avec :</p>
                                            <div className="ileTresorDirections" aria-label="Directions si la case contient un palmier">
                                                <Direction tabDep={this.state.tabDepPalmier}></Direction>
                                            </div>
                                        </section>
                                        <section className="ileTresorBranche">
                                            <p>Sinon, continue avec :</p>
                                            <div className="ileTresorDirections" aria-label="Directions si la case ne contient pas de palmier">
                                                <Direction tabDep={this.state.tabDepSansPalmier}></Direction>
                                            </div>
                                        </section>
                                    </div>
                                )}
                            </div>
                              <div className="ileTresorStatistiques">
                        <div><span>Île</span><strong>{this.state.etape} <small>/ {NOMBRE_NIVEAUX}</small></strong></div>
                        <div><span>Trésors trouvés</span><strong>{this.state.score / 5}</strong></div>
                    </div>
                        </section>

                        <aside className="ileTresorPanneau">
                            <div className="ileTresorChrono">
                                <span>Temps restant</span>
                                <CompteRebours temps={60} finTimer={this.finTimer}></CompteRebours>
                            </div>
                        </aside>
                    </div>
                    <footer className="ileTresorEntete ileTresorEnteteBas">
                        <span>AVENTURE ET ORIENTATION</span>
                        <h1>L'île aux trésors</h1>
                        <p>Repère le bon point de départ, suis les indications et découvre le coffre caché.</p>
                        {this.state.afficheTresor && <div className="ileTresorRetour tresorTrouve" role="status">Le coffre est à toi !</div>}
                    </footer>
                </main></div>}
        </>;
    }
}
