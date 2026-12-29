import { Component } from 'react';

export default class Cases extends Component {

    clic = (event) => {
        const id = parseInt(event.currentTarget.id);
        this.props.clic(id)
}


    render()
    {
        return <div className='casesBoo'>
            {this.props.contenu.map((info, i) => <svg
                id={i}
                onClick={this.clic}
                key={i}
                className={`caseLettreBoo${i === 3 ? ' lettreCentraleBoo' : ''}`}
                aria-label={i === 3 ? `Lettre ${info.lettre}, obligatoire` : `Lettre ${info.lettre}`}
                style={{
                    position: 'absolute',
                    top: `${info.y / 350 * 100}%`,
                    left: `${info.x / 315 * 100}%`,
                    width: `${120 / 315 * 100}%`,
                    height: `${120 / 350 * 100}%`
                }}
                viewBox="0 0 120 120"
            >
                <polygon className="faceLettreBoo" points="120,60 90,112 30,112 0,60 30,8 90,8"></polygon>
                <text className={`celluleLettreBoo ${this.props.animation}`} x="60" y="60">{info.lettre}</text>
            </svg>)}

        </div>
    }
}