const NOMBRE_CASES = 7;
const NOMBRE_PAS_PAR_NIVEAU = [3, 4, 5, 6, 5];

export default class Logique {
    static constuireParcours(etape, avecCondition = false) {
        const niveau = Math.min(etape, NOMBRE_PAS_PAR_NIVEAU.length - 1);
        const nombrePas = NOMBRE_PAS_PAR_NIVEAU[niveau];

        while (true) {
            const parcoursInitial = this.creerParcoursAleatoire(nombrePas);
            if (!parcoursInitial) continue;

            if (!avecCondition) {
                return {
                    taille: NOMBRE_CASES,
                    ...parcoursInitial,
                    conditionnelle: false
                };
            }

            const branches = this.creerBranches(parcoursInitial.tabCase);
            if (!branches) continue;

            const palmierAuCarrefour = Math.random() < 0.5;
            const brancheChoisie = palmierAuCarrefour ? branches.avecPalmier : branches.sansPalmier;
            return {
                taille: NOMBRE_CASES,
                tabCase: [...parcoursInitial.tabCase, ...brancheChoisie.tabCase.slice(1)],
                tabDep: parcoursInitial.tabDep,
                tabDepPalmier: branches.avecPalmier.tabDep,
                tabDepSansPalmier: branches.sansPalmier.tabDep,
                tabCasePalmier: [...parcoursInitial.tabCase, ...branches.avecPalmier.tabCase.slice(1)],
                tabCaseSansPalmier: [...parcoursInitial.tabCase, ...branches.sansPalmier.tabCase.slice(1)],
                caseDecision: parcoursInitial.tabCase[parcoursInitial.tabCase.length - 1],
                palmierAuCarrefour,
                tabCasesPalmiersVoisines: [
                    branches.avecPalmier.tabCase[1],
                    branches.sansPalmier.tabCase[1]
                ],
                conditionnelle: true
            };
        }
    }

    static creerParcoursAleatoire(nombrePas) {
        const depart = Math.floor(Math.random() * NOMBRE_CASES * NOMBRE_CASES);
        const tabCase = [depart];
        const tabDep = [];

        while (tabDep.length < nombrePas) {
            const position = tabCase[tabCase.length - 1];
            const possibilites = this.obtenirDeplacements(position)
                .filter(dep => !tabCase.includes(position + dep));

            if (possibilites.length === 0) {
                return null;
            }

            const dep = possibilites[Math.floor(Math.random() * possibilites.length)];
            tabDep.push(dep);
            tabCase.push(position + dep);
        }

        return { tabCase, tabDep };
    }

    static obtenirDeplacements(position) {
        const x = position % NOMBRE_CASES;
        const y = Math.floor(position / NOMBRE_CASES);
        const deplacements = [];

        if (y > 0) deplacements.push(-NOMBRE_CASES);
        if (y < NOMBRE_CASES - 1) deplacements.push(NOMBRE_CASES);
        if (x > 0) deplacements.push(-1);
        if (x < NOMBRE_CASES - 1) deplacements.push(1);

        return deplacements;
    }

    static creerBranches(tabParcoursInitial) {
        const caseDecision = tabParcoursInitial[tabParcoursInitial.length - 1];
        const casesParcours = new Set(tabParcoursInitial);
        const possibilites = [];

        this.obtenirDeplacements(caseDecision)
            .filter(dep => !casesParcours.has(caseDecision + dep))
            .forEach((premierDeplacement) => {
                const premiereCase = caseDecision + premierDeplacement;
                this.obtenirDeplacements(premiereCase)
                    .filter(dep => {
                        const caseFinale = premiereCase + dep;
                        return caseFinale !== caseDecision
                            && !casesParcours.has(caseFinale)
                            && caseFinale !== premiereCase;
                    })
                    .forEach((secondDeplacement) => {
                        possibilites.push({
                            tabDep: [premierDeplacement, secondDeplacement],
                            tabCase: [caseDecision, premiereCase, premiereCase + secondDeplacement]
                        });
                    });
            });

        const pairesBranches = [];
        for (let index = 0; index < possibilites.length; index++) {
            for (let autreIndex = index + 1; autreIndex < possibilites.length; autreIndex++) {
                const brancheA = possibilites[index];
                const brancheB = possibilites[autreIndex];
                const casesA = new Set(brancheA.tabCase.slice(1));
                const branchesDistinctes = brancheB.tabCase.slice(1).every(position => !casesA.has(position));
                if (brancheA.tabDep[0] !== brancheB.tabDep[0] && branchesDistinctes) {
                    pairesBranches.push([brancheA, brancheB]);
                }
            }
        }

        if (pairesBranches.length === 0) {
            return null;
        }

        const [brancheA, brancheB] = pairesBranches[Math.floor(Math.random() * pairesBranches.length)];
        const brancheAvecPalmier = Math.random() < 0.5 ? brancheA : brancheB;
        const brancheSansPalmier = brancheAvecPalmier === brancheA ? brancheB : brancheA;

        return {
            avecPalmier: brancheAvecPalmier,
            sansPalmier: brancheSansPalmier
        };
    }

    static constructionEmplacement(index, taille) {
        const y = Math.floor(index / taille) + 1;
        const x = index % taille + 1;
        return {
            gridColumnStart: x,
            gridColumnEnd: x,
            gridRowStart: y,
            gridRowEnd: y
        };
    }
}
