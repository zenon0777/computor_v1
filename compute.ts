import * as process from 'process';

/**
 * Parses the input string and returns coefficients in a Map (degree -> coefficient).
 */
function parseEquation(equation: string): Map<number, number> {
    const coefficients = new Map<number, number>();
    // Normalize equation: remove spaces, replace ' = ' with a unique marker to split sides
    const normalizedEq = equation.replace(/\s/g, '').replace('=', '||');
    const [leftSide, rightSide] = normalizedEq.split('||');

    const termsRegex = /([+-]?\d*\.?\d*)\*X\^(\d+)/g;

    // Helper to process terms from one side
    const processSide = (side: string, multiplier: number) => {
        let match;
        while ((match = termsRegex.exec(side)) !== null) {
            const coefficientStr = match[1];
            const exponent = parseInt(match[2]);
            // Handle cases where coefficient is just '+' or '-'
            const coefficient = coefficientStr === '+' || coefficientStr === '' ? 1 :
                coefficientStr === '-' ? -1 :
                    parseFloat(coefficientStr);

            const currentCoeff = coefficients.get(exponent) || 0;
            coefficients.set(exponent, currentCoeff + coefficient * multiplier);
        }
    };

    processSide(leftSide, 1);
    processSide(rightSide, -1);

    // Remove zero coefficients for clarity in reduced form
    coefficients.forEach((coeff, deg) => {
        if (Math.abs(coeff) < 1e-10) {
            coefficients.delete(deg);
        }
    });

    return coefficients;
}

/**
 * Solves a polynomial equation of degree 0, 1, or 2.
 */
function solveEquation(coefficients: Map<number, number>): void {
    let maxDegree = 0;
    coefficients.forEach((_, deg) => {
        if (deg > maxDegree) maxDegree = deg;
    });

    console.log(`Polynomial degree: ${maxDegree}`);

    if (maxDegree > 2) {
        console.log("The polynomial degree is strictly greater than 2, I can't solve.");
        return;
    }

    const a = coefficients.get(2) || 0;
    const b = coefficients.get(1) || 0;
    const c = coefficients.get(0) || 0;

    if (maxDegree === 0) {
        // Degree 0 case: C = 0 or C = SomeNumber
        if (Math.abs(c) < 1e-10) {
            console.log("Any real number is a solution.");
        } else {
            console.log("No solution.");
        }
    } else if (maxDegree === 1) {
        // Degree 1 case: Bx + C = 0 => x = -C/B
        const solution = -c / b;
        console.log(`The solution is:\n${solution}.`);
    } else if (maxDegree === 2) {
        // Degree 2 case: Ax^2 + Bx + C = 0 using the Quadratic Formula
        const discriminant = b * b - 4 * a * c;

        if (discriminant > 0) {
            console.log("Discriminant is strictly positive, the two solutions are:");
            const sol1 = (-b + Math.sqrt(discriminant)) / (2 * a);
            const sol2 = (-b - Math.sqrt(discriminant)) / (2 * a);
            console.log(`${sol1}\n${sol2}`);
        } else if (discriminant === 0) {
            console.log("Discriminant is zero, the solution is:");
            const sol = -b / (2 * a);
            console.log(`${sol}`);
        } else {
            console.log("Discriminant is strictly negative, the two complex solutions are:");
            const realPart = -b / (2 * a);
            const imaginaryPart = Math.sqrt(Math.abs(discriminant)) / (2 * a);
            console.log(`${realPart} + ${imaginaryPart}i`);
            console.log(`${realPart} - ${imaginaryPart}i`);
        }
    }
}

// Main execution logic
const args = process.argv.slice(2);
if (args.length === 0) {
    console.log("Error: No equation provided");
} else {
    const inputEquation = args[0];
    const coefficients = parseEquation(inputEquation);

    // Display Reduced Form
    let reducedForm = "";
    const sortedDegrees = Array.from(coefficients.keys()).sort((a, b) => a - b);
    if (sortedDegrees.length === 0) {
        reducedForm = "0 * X^0";
    } else {
        for (const degree of sortedDegrees) {
            const coeff = coefficients.get(degree)!;
            if (reducedForm === "") {
                // First term, just display it
                reducedForm += `${coeff} * X^${degree}`;
            } else {
                // Subsequent terms, add '+' or '-' based on sign
                if (coeff >= 0) {
                    reducedForm += ` + ${coeff} * X^${degree}`;
                } else {
                    // This handles negative numbers nicely in output, e.g., ' + -9.3 * X^2'
                    reducedForm += ` + ${coeff} * X^${degree}`;
                }
            }
        }
    }
    console.log(`Reduced form: ${reducedForm} = 0`);

    solveEquation(coefficients);
}
