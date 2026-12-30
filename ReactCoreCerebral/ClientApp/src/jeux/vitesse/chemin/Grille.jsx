import { Component } from 'react';
import Logique from './Logique';

export default class Grille extends Component {
    clicCase = (event) => {
        this.props.clic(Number(event.currentTarget.dataset.index));
    }

    render() {
        return <div className="grilleIle">
            {this.props.tabIle.map((emoji, index) => {
                const estTresor = this.props.afficheTresor && index === this.props.tresor;
                const contenu = estTresor ? '💰' : emoji;
                const libelle = estTresor
                    ? 'Trésor découvert'
                    : emoji
                        ? `Case ${index + 1}, ${emoji}`
                        : `Case ${index + 1}, vide`;

                return <button
                    key={index}
                    type="button"
                    data-index={index}
                    className={`caseIle${estTresor ? ' caseTresorTrouve' : ''}`}
                    style={Logique.constructionEmplacement(index, this.props.taille)}
                    onClick={this.clicCase}
                    aria-label={libelle}
                >
                    {contenu}
                </button>;
            })}
        </div>;
    }
}
