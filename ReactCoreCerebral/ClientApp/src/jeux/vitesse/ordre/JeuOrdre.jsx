import React, { Component } from 'react';
import Logique from './Logique';
import Pion from './Pion';
import Bouton from './Bouton';
import { message } from 'antd';
import Resultat from '../commun/Resultat';
import '../../../style/jeux.css';
import withRouter from '../../../components/commun/withRouter';

import CompteRebours from '../commun/CompteRebours';
import { Helmet } from 'react-helmet';

const NOMBRE_NIVEAUX = 5;
const BONUS_NIVEAU_CINQ = 50;



class JeuOrdre extends Component {
    constructor(props) {
        super(props);
        this.nombrePion = 5;
        this.niveau = 1;

        this.donneeLogique = new Logique();


        this.tabPion = [];
        this.fin= false;
        this.stop = false;
        this.containerRef = React.createRef();
        this.ligneRef = React.createRef();
        this.pionElements = new Map();
        this.pionRefs = new Map();
        this.positionsPions = new Map();
        this.animationFrame = null;
        this.dernierFrame = null;
        this.state = {
            donnees: this.donneeLogique.creerDonnees(this.nombrePion),
            boutonSupprimer: false,
            finJeu: false,
            afficheRebours: true,
            score: 0
        }


     
    }

    componentDidMount() {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const margeEcran = document.querySelector('.margeEcran');
        if (margeEcran) { margeEcran.scrollTop = 0; }
    }

    componentWillUnmount() {
        this.arreterAnimationPions();
    }

    obtenirRefPion = (ordre) => {
        if (!this.pionRefs.has(ordre)) {
            this.pionRefs.set(ordre, (element) => {
                if (element) {
                    this.pionElements.set(ordre, element);
                } else {
                    this.pionElements.delete(ordre);
                    this.positionsPions.delete(ordre);
                }
            });
        }

        return this.pionRefs.get(ordre);
    }

    obtenirZonePions = () => {
        const container = this.containerRef.current;
        if (!container) {
            return null;
        }

        const containerRect = container.getBoundingClientRect();
        const ligneRect = this.ligneRef.current?.getBoundingClientRect();
        return {
            largeur: container.clientWidth,
            hauteur: ligneRect
                ? Math.max(0, ligneRect.top - containerRect.top)
                : container.clientHeight
        };
    }

    creerPositionPion = (element, zone) => {
        const maxX = Math.max(0, zone.largeur - element.offsetWidth);
        const maxY = Math.max(0, zone.hauteur - element.offsetHeight);
        const vitesse = 45 + Math.random() * 30;
        const angle = Math.random() * Math.PI * 2;
        let vx = Math.cos(angle) * vitesse;
        let vy = Math.sin(angle) * vitesse;

        if (Math.abs(vx) < 20) vx = vx < 0 ? -20 : 20;
        if (Math.abs(vy) < 20) vy = vy < 0 ? -20 : 20;

        return {
            x: Math.random() * maxX,
            y: Math.random() * maxY,
            vx,
            vy
        };
    }

    appliquerPositionPion = (element, position) => {
        element.style.setProperty('--pion-x', `${position.x}px`);
        element.style.setProperty('--pion-y', `${position.y}px`);
    }

    initialiserPositionsPions = () => {
        const zone = this.obtenirZonePions();
        if (!zone) {
            return;
        }

        this.state.donnees.forEach((donnee) => {
            if (donnee.emplacement !== -1) {
                return;
            }

            const element = this.pionElements.get(donnee.ordre);
            if (!element) {
                return;
            }

            const position = this.creerPositionPion(element, zone);
            this.positionsPions.set(donnee.ordre, position);
            this.appliquerPositionPion(element, position);
        });
    }

    demarrerAnimationPions = () => {
        this.arreterAnimationPions();
        this.dernierFrame = null;
        this.initialiserPositionsPions();
        this.animationFrame = window.requestAnimationFrame(this.animerPions);
    }

    arreterAnimationPions = () => {
        if (this.animationFrame !== null) {
            window.cancelAnimationFrame(this.animationFrame);
            this.animationFrame = null;
        }
        this.dernierFrame = null;
    }

    animerPions = (timestamp) => {
        this.animationFrame = null;
        if (this.nombrePion < 7 || this.stop || this.fin || this.state.finJeu) {
            return;
        }

        const zone = this.obtenirZonePions();
        if (!zone) {
            this.animationFrame = window.requestAnimationFrame(this.animerPions);
            return;
        }

        const delta = this.dernierFrame === null
            ? 0
            : Math.min((timestamp - this.dernierFrame) / 1000, 0.05);
        this.dernierFrame = timestamp;

        this.state.donnees.forEach((donnee) => {
            if (donnee.emplacement !== -1) {
                return;
            }

            const element = this.pionElements.get(donnee.ordre);
            if (!element) {
                return;
            }

            const maxX = Math.max(0, zone.largeur - element.offsetWidth);
            const maxY = Math.max(0, zone.hauteur - element.offsetHeight);
            let position = this.positionsPions.get(donnee.ordre);
            if (!position) {
                position = this.creerPositionPion(element, zone);
                this.positionsPions.set(donnee.ordre, position);
            } else {
                position.x += position.vx * delta;
                position.y += position.vy * delta;
            }

            if (position.x <= 0) {
                position.x = 0;
                position.vx = Math.abs(position.vx);
            } else if (position.x >= maxX) {
                position.x = maxX;
                position.vx = -Math.abs(position.vx);
            }
            if (position.y <= 0) {
                position.y = 0;
                position.vy = Math.abs(position.vy);
            } else if (position.y >= maxY) {
                position.y = maxY;
                position.vy = -Math.abs(position.vy);
            }

            this.appliquerPositionPion(element, position);
        });

        this.animationFrame = window.requestAnimationFrame(this.animerPions);
    }



    afficherMessage(resultat) {

        if (resultat === null) return;

        if (resultat) {

            this.stop = true;
            message.success("Bravo", .7, this.nouveauJeu);

        }
        else {
            message.error("L'ordre n'est pas correcte", 1.5, this.reset);
        }
    }

 nouveauJeu = () => {
        if (this.fin===true) return;
        this.stop = false;
        const niveauAvant = this.niveau;
        let bonus = 0;
        let score = this.state.score + this.tabPion.length;
        this.tabPion = [];
        
        if (this.niveau < NOMBRE_NIVEAUX) {
            this.nombrePion++;
            this.niveau++;
            if (niveauAvant < NOMBRE_NIVEAUX && this.niveau === NOMBRE_NIVEAUX) {
                bonus = BONUS_NIVEAU_CINQ;
                score += bonus;
            }
        }
        this.setState({
            donnees: this.donneeLogique.creerDonnees(this.nombrePion),
            boutonSupprimer: false,
            finJeu: false,
            score

        }, () => {
            this.positionsPions.clear();
            if (this.nombrePion >= 7) {
                this.demarrerAnimationPions();
            } else {
                this.arreterAnimationPions();
            }
            if (bonus > 0) {
                message.success(`Niveau ${NOMBRE_NIVEAUX} atteint : bonus de ${bonus} points !`, 2);
            }
        });
    }


    reset = () => {
        this.setState({ boutonSupprimer: true });
    }

    terminerJeu = () => {
        this.setState({ finJeu: true });
    }

    finTimer = () => {
        this.fin = true;
        this.arreterAnimationPions();
        let scoreFin = this.donneeLogique.nombrePionsTries(this.tabPion);
        this.setState({ finJeu: true, score : this.state.score + scoreFin });
    }

    clickPion = (ordre) => {
        if (this.state.donnees[ordre].emplacement === -1) {
            let donneeActualise = [...this.state.donnees];
            donneeActualise[ordre].emplacement = this.tabPion.length + 1;
            this.tabPion = [...this.tabPion, ordre];
            this.setState({ donnees: donneeActualise });
            this.setState({ boutonSupprimer: true });
            this.afficherMessage(this.donneeLogique.EstCorrect(this.tabPion, this.state.donnees));
                  

            
            
        }
    }

    clickBouton = () => {
        if (this.stop) return;
        let donneeActualise = [...this.state.donnees];
        let ordre = this.tabPion[this.tabPion.length - 1];
        this.tabPion.splice(this.tabPion.length - 1, 1);
        donneeActualise[ordre].emplacement = -1;
        this.setState({ donnees: donneeActualise});
        if (this.tabPion.length === 0) this.setState({ boutonSupprimer: false })
    }

    render() {

        return (<div>
            <Helmet>
                <title>Remettre les nombres dans l'ordre</title>
                <meta name="description" content="Un jeu très facile à comprendre où il suffit de remettre une série de nombres dans l'ordre croissant." />

            </Helmet>

            {!this.state.finJeu ? <React.Fragment><div className="jeuOrdre">
                    <div className="compteurJeuOrdre" role="status" aria-live="polite">
                        <span>Niveau {this.niveau} / {NOMBRE_NIVEAUX}</span>
                        <span>Score : {this.state.score}</span>
                    </div>
                    <div className={`containerOr${this.nombrePion >= 7 ? ' pionsEnMouvement' : ''}`} ref={this.containerRef}>{this.state.donnees.map((el) => <Pion key={el.ordre} donnee={el} click={this.clickPion} test={this.state.test} mouvement={this.nombrePion >= 7} elementRef={this.obtenirRefPion(el.ordre)}></Pion>)}
                    <div className="ligneGriseOr" ref={this.ligneRef}></div>  </div>  {this.state.boutonSupprimer && <div className='centre'><Bouton click={this.clickBouton}></Bouton></div>}</div>
          <div className="centre marge20">
                {this.state.afficheRebours && <CompteRebours temps={50} finTimer={this.finTimer}></CompteRebours>}</div>
           <div className="centre titreJeu">Remettre les nombres dans l'ordre</div>
            </React.Fragment> : <Resultat score={this.state.score} typeExo='vitesseordre'></Resultat>}
        </div>)
    }

}


export default withRouter(JeuOrdre);