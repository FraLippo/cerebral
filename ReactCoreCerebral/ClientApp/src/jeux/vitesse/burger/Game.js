const burgers = [
    { nom: 'Cheeseburger', ingredients: [7, 1, 3, 2, 6] },
    { nom: 'Hamburger', ingredients: [7, 1, 2, 9, 10, 6] },
    { nom: 'Double Cheese', ingredients: [7, 1, 3, 1, 3, 2, 6] },
    { nom: 'Bacon Burger', ingredients: [7, 1, 5, 3, 2, 5, 6] },
    { nom: 'Classic Burger', ingredients: [7, 1, 4, 8, 10, 2, 6] },
    { nom: 'Veggie Burger', ingredients: [7, 4, 8, 3, 10, 4,6] },
    { nom: 'Royal Burger', ingredients: [7, 1, 3, 5, 4, 8, 6] },
    { nom: 'Evalquiz Burger', ingredients: [7, 2, 10, 1, 8, 3, 6] },
    { nom: 'Montagnard Burger', ingredients: [7, 3, 10, 1, 5, 3, 6] }
];

const ingredientNames = {
    1: 'Steak',
    2: 'Ketchup',
    3: 'Fromage',
    4: 'Salade',
    5: 'Bacon',
    6: 'Pain haut',
    7: 'Pain bas',
    8: 'Tomate',
    9: 'Cornichon',
    10: 'Oignon'
};

export class Game {
    elementPositions = [];
    ordreBurger = [];
    ordreCommande = [];
    nomBurger = '';
    ingredientRetire = null;
    indexIngredientRemplace = null;
    ingredientRemplaceDe = null;
    ingredientRemplacePar = null;
    observers = [];
    score = 0;
    numeroCommande = 0;
    groupeBurgers = null;
    burgersUtilises = new Set();

    creerJeu() {
        this.construireBurger();
        this.construireGrille();
    }

    construireBurger(nouvelleCommande = true) {
        if (nouvelleCommande) {
            this.numeroCommande += 1;
        }

        const nouveauGroupe = this.numeroCommande <= 2 ? 'courts' : 'longs';
        if (this.groupeBurgers !== nouveauGroupe) {
            this.groupeBurgers = nouveauGroupe;
            this.burgersUtilises = new Set();
        }

        const burgersDuGroupe = nouveauGroupe === 'courts' ? burgers.slice(0, 4) : burgers.slice(4);
        const commandesPossibles = burgersDuGroupe.filter(({ nom }) => nom !== this.nomBurger);
        let commandesInedites = commandesPossibles.filter(
            ({ nom }) => !this.burgersUtilises.has(nom)
        );
        if (commandesInedites.length === 0) {
            this.burgersUtilises = new Set(this.nomBurger ? [this.nomBurger] : []);
            commandesInedites = commandesPossibles;
        }

        const burger = commandesInedites[Math.floor(Math.random() * commandesInedites.length)];
        this.burgersUtilises.add(burger.nom);
        this.nomBurger = burger.nom;
        this.ordreBurger = [...burger.ingredients];
        this.ingredientRetire = null;
        this.indexIngredientRemplace = null;
        this.ingredientRemplaceDe = null;
        this.ingredientRemplacePar = null;
        this.ordreCommande = [...this.ordreBurger];

        if (this.numeroCommande === 3) {
            const ingredientsRetirables = [...new Set(
                this.ordreBurger.filter((ingredient) => ingredient !== 6 && ingredient !== 7)
            )];
            this.ingredientRetire =
                ingredientsRetirables[Math.floor(Math.random() * ingredientsRetirables.length)];
            this.ordreCommande = this.ordreBurger.filter(
                (ingredient) => ingredient !== this.ingredientRetire
            );
        }

        if (this.numeroCommande === 4) {
            const indicesRemplacables = this.ordreBurger
                .map((ingredient, index) => ingredient !== 6 && ingredient !== 7 ? index : -1)
                .filter((index) => index !== -1);
            this.indexIngredientRemplace =
                indicesRemplacables[Math.floor(Math.random() * indicesRemplacables.length)];
            this.ingredientRemplaceDe = this.ordreBurger[this.indexIngredientRemplace];
            const ingredientsDeRemplacement = [1, 2, 3, 4, 5, 8, 9, 10]
                .filter((ingredient) => ingredient !== this.ingredientRemplaceDe);
            this.ingredientRemplacePar =
                ingredientsDeRemplacement[Math.floor(Math.random() * ingredientsDeRemplacement.length)];
            this.ordreCommande = this.ordreBurger.map((ingredient) =>
                ingredient === this.ingredientRemplaceDe ? this.ingredientRemplacePar : ingredient
            );
        }
    }

    preparerCommande() {
        let messageSpecial = null;
        if (this.ingredientRetire !== null) {
            messageSpecial = `Le client ne veut pas de ${ingredientNames[this.ingredientRetire].toLowerCase()}.`;
        } else if (this.ingredientRemplaceDe !== null) {
            messageSpecial = `Le client demande de remplacer ${ingredientNames[this.ingredientRemplaceDe].toLowerCase()} par ${ingredientNames[this.ingredientRemplacePar].toLowerCase()}.`;
        }

        return {
            id: this.numeroCommande,
            nom: this.nomBurger,
            ingredients: this.ordreBurger.map((ingredient) => ingredientNames[ingredient]),
            messageSpecial
        };
    }

    construireGrille() {
        const nombreRangees = Math.max(5, this.ordreCommande.length);
        this.elementPositions = Array.from(
            { length: nombreRangees * 3 },
            () => [-1, -1, -1]
        );

        const ingredientsDisponibles = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
        const emplacementsIngredients = [];

        for (let y = 0; y < nombreRangees && y < 5; y += 1) {
            emplacementsIngredients.push([0, y], [2, y]);
        }

        for (let index = ingredientsDisponibles.length - 1; index > 0; index -= 1) {
            const aleatoire = Math.floor(Math.random() * (index + 1));
            [ingredientsDisponibles[index], ingredientsDisponibles[aleatoire]] =
                [ingredientsDisponibles[aleatoire], ingredientsDisponibles[index]];
        }

        emplacementsIngredients.forEach(([x, y], index) => {
            if (index < ingredientsDisponibles.length) {
                this.elementPositions[y * 3 + x] = [x, y, ingredientsDisponibles[index]];
            }
        });
    }

    moveElement(toX, toY, type, fromIndex) {
        const source = this.elementPositions[fromIndex];
        if (!source || source[2] !== type || !this.canMoveElement(toX, toY, type, fromIndex)) {
            return;
        }

        const cible = toY * 3 + toX;
        if (source[0] === 1) {
            this.observers[fromIndex]?.([-1, -1, -1]);
            this.elementPositions[fromIndex] = [-1, -1, -1];

            if (toX !== 1) {
                return;
            }
        }

        this.observers[cible]?.([toX, toY, type]);
        this.elementPositions[cible] = [toX, toY, type];
    }

    canMoveElement(toX, toY, type, fromIndex) {
        const cible = this.elementPositions[toY * 3 + toX];
        if (!cible) {
            return false;
        }

        if (cible[0] === -1) {
            return toX === 1;
        }

        const source = this.elementPositions[fromIndex];
        return toX !== 1 &&
            source?.[0] === 1 &&
            source[2] === type &&
            cible[2] === type;
    }

    verifierResultat() {
        const compositionSurPlateau = this.ordreCommande
            .map((_, index) => this.elementPositions[index * 3 + 1][2])
            .reverse();

        let recettesAdaptees = [this.ingredientRetire === null
            ? [...this.ordreBurger]
            : this.ordreBurger.filter((ingredient) => ingredient !== this.ingredientRetire)];
        if (this.ingredientRemplaceDe !== null) {
            recettesAdaptees = [this.ordreBurger.map((ingredient) =>
                ingredient === this.ingredientRemplaceDe ? this.ingredientRemplacePar : ingredient
            )];
        }
        const compositionAttendue = recettesAdaptees.some(
            (recette) => recette.length === this.ordreCommande.length &&
                recette.every((ingredient, index) => ingredient === this.ordreCommande[index])
        );
        const compositionCorrespond = recettesAdaptees.some(
            (recette) => recette.length === compositionSurPlateau.length &&
                recette.every((ingredient, index) => ingredient === compositionSurPlateau[index])
        );
        const rangeesRestantesVides = this.elementPositions
            .filter((_, index) => index % 3 === 1)
            .slice(this.ordreCommande.length)
            .every((position) => position[2] === -1);
        const commandeCorrecte = compositionAttendue && compositionCorrespond && rangeesRestantesVides;

        if (commandeCorrecte) {
            this.score += 20;
        }

        return commandeCorrecte;
    }

    observe(o, index) {
        this.observers[index] = o;
        return () => {
            if (this.observers[index] === o) {
                delete this.observers[index];
            }
        };
    }

    reset() {
        this.construireBurger();
        return this.reconstruirePlateau();
    }

    nouvelEssai() {
        this.construireBurger(false);
        return this.reconstruirePlateau();
    }

    reconstruirePlateau() {
        this.construireGrille();

        this.elementPositions.forEach((position, index) => {
            this.observers[index]?.(position);
        });

        return this.preparerCommande();
    }
}
