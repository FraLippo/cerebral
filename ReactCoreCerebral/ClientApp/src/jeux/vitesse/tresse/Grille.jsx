
import React, { Component } from 'react';
import couleursTresse from './couleurs';

export default class Grille extends Component
{

  
    constructionEmplacement(index) {
   
  
        return {
            gridColumn: ((index % 4) * 2) + 2 + ' / span 2',
         
            gridRow: ((Math.floor(index / 4)) * 2) + 2 + ' / span 2',
 
        }
    }

    construireClasse(no)
    {
        const couleur = couleursTresse[no - 1];
        return couleur ? `${couleur.nom}Tresse` : '';
    }

    render()
    {
        return <React.Fragment>
            <React.Fragment>{this.props.tabGrille.map((no, i) =>
             <div className={this.construireClasse(no)}  key={i+400} id={i+400} style={this.constructionEmplacement(i)}></div>)}</React.Fragment>
             
             
             </React.Fragment>
    }
}