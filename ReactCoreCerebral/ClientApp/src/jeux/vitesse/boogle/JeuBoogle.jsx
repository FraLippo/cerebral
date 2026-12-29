import { Component } from 'react';
import DonneeMots from './data';
import Cases from './Cases';
import { Button, message } from 'antd';
import CreerLettres from './Logique';
import CompteRebours from '../commun/CompteRebours';
import { Helmet } from 'react-helmet';
import Resultat from '../commun/Resultat';


const NOTIRAGEMAX = 9;

export default class JeuBoogle extends Component {

    constructor() {
        super();
        let tabLettres = CreerLettres();

        this.donnee = DonneeMots;
        this.donnee.info.lettres = tabLettres;
        this.fin = false;


        this.state = {
            tabLettres: this.construireTableauLettres(),
            lettresEnCours: [],
            msgInfo: '',
            finJeu: false,
            score: 0,
            animation: 'animationLettreBoo',
            noTirage: 0
        }
    }

    componentDidMount() {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        const margeEcran = document.querySelector('.margeEcran');
        if (margeEcran) { margeEcran.scrollTop = 0; }
    }

    construireTableauLettres() {
        let tabLettres = CreerLettres();
        let tabPositionsLettres = [{ x: 0, y: 55, lettre: tabLettres[0] },
        { x: 95, y: 0, lettre: tabLettres[1] },
        { x: 190, y: 55, lettre: tabLettres[2] },
        { x: 95, y: 110, lettre: tabLettres[3] },
        { x: 0, y: 165, lettre: tabLettres[4] },
        { x: 95, y: 220, lettre: tabLettres[5] },
        { x: 190, y: 165, lettre: tabLettres[6] }]
        return tabPositionsLettres;

    }

    clic = (id) => {
        if (this.fin) return;
        let lettres = [...this.state.lettresEnCours];
        if (lettres.length > 14) return;
        lettres.push(this.state.tabLettres[id].lettre);
        this.setState({ lettresEnCours: lettres })
    }

    calculScore = (mot) => {
        let score = this.state.score;
        if (mot.length <= 5) {
            score += mot.length;
        }
        else {
            score += (mot.length * 2);
        }
        this.setState({ score });

    }


    envoyerMessage = () => {
        if (this.fin) return;
        if (this.state.lettresEnCours.length <= 3) {
            this.setState({ msgInfo: "Les mots doivent avoir plus de 3 lettres." });
            return;
        }
        if (this.state.lettresEnCours.find(l => l === this.state.tabLettres[3].lettre) === undefined) {
            this.setState({ msgInfo: "Le mot doit obligatoirement contenir la lettre " + this.state.tabLettres[3].lettre + "." });
            return;
        }
        this.setState({ animation: '' });
        let mot = this.state.lettresEnCours.join('');

        let url = new URL(import.meta.env.VITE_URL_VERIFIERMOT);
        var data = new FormData();
        data.append('mot', mot);
        fetch(url, {
            method: "POST",
            body: data
        }).then(res => res.json())
            .then(res => {
                if (!res) {
                    this.setState({ msgInfo: "Le mot  " + mot + " est inconnu dans notre dictionnaire." });

                }
                else {

                    this.calculScore(mot);
                    let noTirage = this.state.noTirage + 1;
                    if (noTirage === NOTIRAGEMAX) {
                        this.fin = true;
                        this.setState({ score : this.state.score + 40 });

                        message.info("Bravo, tu as réussi ! (+40 points)", this.finJeu)
                    }
                    else {
                        this.setState({
                            lettresEnCours: [],
                            msgInfo: '',
                            tabLettres: this.construireTableauLettres(),
                            animation: 'animationLettreBoo',
                            noTirage
                        })
                    }

                }
            });
    }

    finJeu = () => {
        this.finJeu = false;
        this.setState({ finJeu: true, score : this.state.score + 20 })
    }

    reset = () => {
        this.setState({
            lettresEnCours: [],
            msgInfo: ''
        })
    }

    finTimer = () =>
    {
        this.setState({ finJeu: true})
    }
    render() {
        return <div>
            <Helmet>
                <title>Jeu de lettres : Le jeu des 9 mots</title>
                <meta name="description" content="Un jeu de lettres en ligne facile, gratuit, sans inscription, où vous devez trouver 9 mots avec 7 lettres. Pour les amateurs de jeux de lettres de type Motus, Boogle, Slam..." />
            </Helmet>
            {this.state.finJeu ?
                <Resultat score={this.state.score} typeExo='vitesseboogle'></Resultat> :
                <div className="plateauBoo">
                    <header className="boogleEntete">
                        <p>Compose des mots à partir des lettres du plateau.</p>
                    </header>
                    <div className="boogleZoneJeu">
                        <section className="boogleCartePlateau" aria-label="Plateau de lettres">
                    
                            <Cases contenu={this.state.tabLettres} animation={this.state.animation} clic={this.clic}></Cases>
                            <div className="boogleAidePlateau">La lettre dorée doit apparaître dans chaque mot.</div>
                        </section>
                        <section className="boogleCarteJeu" aria-label="Saisie et score">
                            <div className="boogleMot" aria-live="polite">
                                {this.state.lettresEnCours.length > 0
                                    ? this.state.lettresEnCours.map((lettre, index) => <span className="boogleJeton" key={index}>{lettre}</span>)
                                    : <span className="boogleMotVide">Choisis les lettres sur le plateau</span>}
                            </div>
                            <div className="msgInfoBoo" role="status">{this.state.msgInfo || 'Les mots doivent contenir au moins 4 lettres.'}</div>
                            <div className="boogleActions">
                                <Button type="primary" onClick={this.envoyerMessage}>Valider le mot</Button>
                                <Button onClick={this.reset}>Effacer</Button>
                            </div>
                            <div className="boogleStats">
                                <div className="boogleStat">
                                    <span>Score</span>
                                    <strong>{this.state.score}</strong>
                                </div>
                                <div className="boogleStat">
                                    <span>Mots trouvés</span>
                                    <strong>{this.state.noTirage}<small> / {NOTIRAGEMAX}</small></strong>
                                </div>
                                <div className="boogleStat boogleStatTemps">
                                    <span>Temps</span>
                                    <CompteRebours temps={90} finTimer={this.finTimer}></CompteRebours>
                                </div>
                            </div>
                        </section>
                    </div>
                    <div className="boogleRegles">
                        <strong>Comment jouer ?</strong>
                        <span>Trouve 9 mots de plus de 3 lettres. La lettre dorée est obligatoire, tu peux réutiliser les lettres et les mots longs rapportent plus de points.</span>
                    </div>
                </div>
            }

        </div>
    }
}
