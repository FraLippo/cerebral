import React, { Component } from 'react';
import couleursTresse from './couleurs';


export default class GrilleCouleur extends Component
{
    constructionEmplacementH(position)
    {
        return {
            gridColumn: (position * 2) + 2 + ' / span 2',
            gridRow: 1
        }
    }

    constructionEmplacementV(position)
    {
        return {
           
            gridColumn: 1,
            gridRow: (position * 2) + 2 + ' / span 2',
        }
    }

    clicV = (event) =>
    {
        const id = parseInt(event.currentTarget.id);
        this.props.clicV(id-20);
    }
    clicH = (event) =>
    {
       
        const id = parseInt(event.currentTarget.id);
    
        this.props.clicH(id-10);
    }
  
    choixImage = (nom) => couleursTresse.find((couleur) => couleur.nom === nom);
    render()
    {
        return <React.Fragment>
            <React.Fragment>{this.props.tabGrilleH.map((nom, i) =>
             <div className='brushTresse' id={i+10} onClick={this.clicH}   key={i+10}  style={this.constructionEmplacementH(i)}>{nom !== '' && <img draggable="false" src={this.choixImage(nom).pinceau} style={{ filter: this.choixImage(nom).filtre }} alt="pinceau"></img>}</div>)}</React.Fragment>
               <React.Fragment>{this.props.tabGrilleV.map((nom, i) =>
             <div className='brushTresse' id={i+20} onClick={this.clicV}  key={i+20}  style={this.constructionEmplacementV(i)}>{nom !== '' &&<img draggable="false" src={this.choixImage(nom).pinceau} style={{ filter: this.choixImage(nom).filtre }} alt="pinceau"></img>}</div>)}</React.Fragment>
             
             </React.Fragment>
    }
}