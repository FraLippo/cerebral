import { Component } from 'react';


export default class Grille extends Component
{
    render()
    {
        const taille = Math.sqrt(this.props.tabGrille.length);
        return this.props.tabGrille.map((type, i) => {
            if (this.props.pieceOption || this.props.piecePlacee) {
                if (type !== 1) {
                    return <div key={i + this.props.no} className='casePieceVide' />;
                }

                const ligne = Math.floor(i / taille);
                const colonne = i % taille;
                const aVoisin = (position) =>
                    position >= 0 &&
                    position < this.props.tabGrille.length &&
                    this.props.tabGrille[position] === 1;
                const haut = ligne > 0 && aVoisin(i - taille);
                const droite = colonne < taille - 1 && aVoisin(i + 1);
                const bas = ligne < taille - 1 && aVoisin(i + taille);
                const gauche = colonne > 0 && aVoisin(i - 1);
                const diagonaleHautGauche = ligne > 0 && colonne > 0 && aVoisin(i - taille - 1);
                const diagonaleHautDroite = ligne > 0 && colonne < taille - 1 && aVoisin(i - taille + 1);
                const diagonaleBasGauche = ligne < taille - 1 && colonne > 0 && aVoisin(i + taille - 1);
                const diagonaleBasDroite = ligne < taille - 1 &&
                    colonne < taille - 1 &&
                    aVoisin(i + taille + 1);
                const classes = ['casePieceComplet'];

                if (!haut && !gauche && !diagonaleHautGauche) classes.push('coinPieceHautGauche');
                if (!haut && !droite && !diagonaleHautDroite) classes.push('coinPieceHautDroit');
                if (!bas && !gauche && !diagonaleBasGauche) classes.push('coinPieceBasGauche');
                if (!bas && !droite && !diagonaleBasDroite) classes.push('coinPieceBasDroit');

                return <div key={i + this.props.no} className={classes.join(' ')} />;
            }

            if (this.props.pieceManquante && type === 0) {
                const ligne = Math.floor(i / taille);
                const colonne = i % taille;
                const aVoisinManquant = (position) =>
                    position >= 0 &&
                    position < this.props.tabGrille.length &&
                    this.props.tabGrille[position] === 0;
                const haut = ligne > 0 && aVoisinManquant(i - taille);
                const droite = colonne < taille - 1 && aVoisinManquant(i + 1);
                const bas = ligne < taille - 1 && aVoisinManquant(i + taille);
                const gauche = colonne > 0 && aVoisinManquant(i - 1);
                const diagonaleHautGauche =
                    ligne > 0 && colonne > 0 && aVoisinManquant(i - taille - 1);
                const diagonaleHautDroite =
                    ligne > 0 && colonne < taille - 1 && aVoisinManquant(i - taille + 1);
                const diagonaleBasGauche =
                    ligne < taille - 1 && colonne > 0 && aVoisinManquant(i + taille - 1);
                const diagonaleBasDroite =
                    ligne < taille - 1 &&
                    colonne < taille - 1 &&
                    aVoisinManquant(i + taille + 1);
                const classes = ['caseVideComplet', 'caseManquante'];

                if (!haut && !gauche && !diagonaleHautGauche) classes.push('coinPieceHautGauche');
                if (!haut && !droite && !diagonaleHautDroite) classes.push('coinPieceHautDroit');
                if (!bas && !gauche && !diagonaleBasGauche) classes.push('coinPieceBasGauche');
                if (!bas && !droite && !diagonaleBasDroite) classes.push('coinPieceBasDroit');

                return <div key={i + this.props.no} className={classes.join(' ')} />;
            }

            const classeCase = type === 1
                ? 'caseCompletBleu'
                : type === 0
                    ? 'caseVideComplet'
                    : this.props.noJeu % 2 === 0
                        ? 'caseVideComplet2'
                        : 'caseBlancheComplet';
            const classes = [classeCase];

            return <div key={i + this.props.no} className={classes.join(' ')} />;
        });
    }
}