import React, { Component } from 'react';
import GrilleCouleur from './GrilleCouleur';
import Grille from './Grille';
import { message } from 'antd';
import CompteRebours from '../commun/CompteRebours';
import Resultat from '../commun/Resultat';
import { Helmet } from 'react-helmet';
import couleursTresse from './couleurs';

const TAILLE_GRILLE = 4;
const couleursDisponibles = couleursTresse.map(({ nom }) => nom);
const nombreTraitsPourJeu = (noJeu) => Math.min(noJeu + 1, TAILLE_GRILLE);

export default class JeuTresse extends Component {
    constructor() {
        super();
        this.noJeu = 1;
        this.fin = false;
        this.tabGrilleInit = Array(TAILLE_GRILLE * TAILLE_GRILLE).fill(0);
        const jeuInitial = this.genererJeu(this.noJeu);
        this.state = {
            afficheResultat: false,
            tabGrilleH: jeuInitial.tabGrilleH,
            tabGrilleV: jeuInitial.tabGrilleV,
            noJeu: this.noJeu,
            score: 0,
            tabGrille: [...this.tabGrilleInit],
            tabGrilleVerif: this.construire(
                [...this.tabGrilleInit],
                jeuInitial.tabGrilleH,
                jeuInitial.tabGrilleV
            )
        };
    }

    componentDidMount() {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const margeEcran = document.querySelector('.margeEcran');
        if (margeEcran) { margeEcran.scrollTop = 0; }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    noCouleur = (couleur) => couleursDisponibles.indexOf(couleur) + 1;

    genererJeu = (noJeu) => {
        const nombreTraits = nombreTraitsPourJeu(noJeu);
        const genererLignes = () => {
            const lignes = Array(TAILLE_GRILLE).fill('');
            const indices = this.shuffleArray(
                Array.from({ length: TAILLE_GRILLE }, (_, index) => index)
            ).slice(0, nombreTraits);

            indices.forEach((index) => {
                lignes[index] = couleursDisponibles[
                    Math.floor(Math.random() * couleursDisponibles.length)
                ];
            });
            return lignes;
        };
        const tabGrilleH = genererLignes();
        const tabGrilleV = genererLignes();

        return { tabGrilleH, tabGrilleV };
    };

    construire = (tabGrilleVerif, tabGrilleH, tabGrilleV) => {
        let tabCouleur = [];
        for (let index = 0; index < tabGrilleH.length; index++) {
            if (tabGrilleH[index] !== '') {
                tabCouleur.push({ orientation: 'H', couleur: tabGrilleH[index], index });
            }
        }
        for (let index = 0; index < tabGrilleV.length; index++) {
            if (tabGrilleV[index] !== '') {
                tabCouleur.push({ orientation: 'V', couleur: tabGrilleV[index], index });
            }
        }

        tabCouleur = this.shuffleArray(tabCouleur);

        for (let i = 0; i < tabCouleur.length; i++) {
            const couleur = this.noCouleur(tabCouleur[i].couleur);
            if (tabCouleur[i].orientation === 'H') {
                for (let index = 0; index < TAILLE_GRILLE; index++) {
                    tabGrilleVerif[tabCouleur[i].index + (index * TAILLE_GRILLE)] = couleur;
                }
            } else {
                for (let index = 0; index < TAILLE_GRILLE; index++) {
                    tabGrilleVerif[(tabCouleur[i].index * TAILLE_GRILLE) + index] = couleur;
                }
            }
        }
        return tabGrilleVerif;
    };

    nouveauJeu = () => {
        this.noJeu++;
        this.fin = false;
        const jeu = this.genererJeu(this.noJeu);
        if(this.noJeu == 6)
        {
            message.success("Super, tu as terminé (+30 points)");
            this.setState((state) =>({ afficheResultat: true,
                score : state.score +30 + (this.noJeu * 5) 
        }));
             return;
        }
        this.setState((state) => ({
            noJeu: this.noJeu,
            score: state.score + (this.noJeu * 5),
            tabGrilleH: jeu.tabGrilleH,
            tabGrilleV: jeu.tabGrilleV,
            tabGrille: [...this.tabGrilleInit],
            tabGrilleVerif: this.construire(
                [...this.tabGrilleInit],
                jeu.tabGrilleH,
                jeu.tabGrilleV
            )
        }));
    };

    verifierFin = () => {
        for (let i = 0; i < this.state.tabGrilleVerif.length; i++) {
            if (this.state.tabGrilleVerif[i] !== this.state.tabGrille[i]) {
                return false;
            }
        }
        this.fin = true;
        message.success('bravo', .5, this.nouveauJeu);
    };

    clicH = (id) => {
        if (this.state.tabGrilleH[id] === '' || this.fin) return;

        const couleur = this.noCouleur(this.state.tabGrilleH[id]);
        const nouveauTabGrille = [...this.state.tabGrille];
        for (let index = 0; index < TAILLE_GRILLE; index++) {
            nouveauTabGrille[id + (index * TAILLE_GRILLE)] = couleur;
        }
        this.setState({ tabGrille: nouveauTabGrille }, this.verifierFin);
    };

    clicV = (id) => {
        if (this.state.tabGrilleV[id] === '' || this.fin) return;

        const couleur = this.noCouleur(this.state.tabGrilleV[id]);
        const nouveauTabGrille = [...this.state.tabGrille];
        for (let index = 0; index < TAILLE_GRILLE; index++) {
            nouveauTabGrille[(id * TAILLE_GRILLE) + index] = couleur;
        }
        this.setState({ tabGrille: nouveauTabGrille }, this.verifierFin);
    };

    finTimer = () => {
        this.setState({ afficheResultat: true });
    };

    render() {
        const nombreTraits = nombreTraitsPourJeu(this.state.noJeu);

        return (
            <React.Fragment>
                <Helmet>
                    <title>Le jeu du peintre</title>
                    <meta name="description" content="Un test d'attention et de concentration où vous devez reconstituer les bonnes couleurs d'un dessin dans l'ordre." />
                </Helmet>
                {this.state.afficheResultat ?
                    <Resultat score={this.state.score} typeExo='vitessetresse'></Resultat> :
                    <div><div className='jeuTresse'>
                        <div className='grilleTresse'>
                            <GrilleCouleur clicV={this.clicV} clicH={this.clicH} tabGrilleH={this.state.tabGrilleH} tabGrilleV={this.state.tabGrilleV}></GrilleCouleur>
                            <Grille tabGrille={this.state.tabGrille}></Grille>
                        </div>
                        <div className='grilleTresse'>
                            <Grille tabGrille={this.state.tabGrilleVerif}></Grille>
                        </div>
                    </div>
                        <div className="centre marge10"><CompteRebours temps={70} finTimer={this.finTimer}></CompteRebours></div>
                        <div className="centre fontMoyenne">Jeu : {this.state.noJeu} / 5 — {nombreTraits} lignes et colonnes coloriées</div>
                        <p><strong>Clique sur les pinceaux coloriés dans l'ordre pour reconstituer le même dessin.</strong></p>
                        <p>Améliore ta mémoire visuelle et ta rapidité d'analyse avec ce jeu de réflexion dynamique.
                            En reconstituant le dessin le plus vite possible, tu entraînes ton attention, ta perception des détails et ta capacité à reconnaître des formes en un clin d’œil.
                            Un excellent exercice cognitif pour booster concentration, réactivité et agilité mentale tout en s'amusant.</p>
                    </div>}
            </React.Fragment>
        );
    }
}
