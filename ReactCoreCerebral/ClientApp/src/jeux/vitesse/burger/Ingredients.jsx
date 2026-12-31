export const Ingredients = ({ commande }) => (
    <section className="ticketCommande" aria-label="Ticket de commande">
        <div className="ticketEntete">
            <div><strong>{commande.nom}</strong></div>
        </div>
        {commande.messageSpecial && (
            <p className="ticketMessageSpecial" role="note">{commande.messageSpecial}</p>
        )}
        <div className="ticketRecette">
            <h3>Recette</h3>
            <ol>
                {commande.ingredients.map((ingredient, index) => (
                    <li key={`${ingredient}-${index}`}>{ingredient}</li>
                ))}
            </ol>
        </div>
    </section>
);
