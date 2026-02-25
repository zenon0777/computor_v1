"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var process = require("process");
/**
 * Parses the input string and returns coefficients in a Map (degree -> coefficient).
 */
function parseEquation(equation) {
    var coefficients = new Map();
    // Normalize equation: remove spaces, replace ' = ' with a unique marker to split sides
    var normalizedEq = equation.replace(/\s/g, '').replace('=', '||');
    var _a = normalizedEq.split('||'), leftSide = _a[0], rightSide = _a[1];
    var termsRegex = /([+-]?\d*\.?\d*)\*X\^(\d+)/g;
    // Helper to process terms from one side
    var processSide = function (side, multiplier) {
        var match;
        while ((match = termsRegex.exec(side)) !== null) {
            var coefficientStr = match[1];
            var exponent = parseInt(match[2]);
            // Handle cases where coefficient is just '+' or '-'
            var coefficient = coefficientStr === '+' || coefficientStr === '' ? 1 :
                coefficientStr === '-' ? -1 :
                    parseFloat(coefficientStr);
            var currentCoeff = coefficients.get(exponent) || 0;
            coefficients.set(exponent, currentCoeff + coefficient * multiplier);
        }
    };
    processSide(leftSide, 1);
    processSide(rightSide, -1);
    // Remove zero coefficients for clarity in reduced form
    coefficients.forEach(function (coeff, deg) {
        if (Math.abs(coeff) < 1e-10) {
            coefficients.delete(deg);
        }
    });
    return coefficients;
}
/**
 * Solves a polynomial equation of degree 0, 1, or 2.
 */
function solveEquation(coefficients) {
    var maxDegree = 0;
    coefficients.forEach(function (_, deg) {
        if (deg > maxDegree)
            maxDegree = deg;
    });
    console.log("Polynomial degree: ".concat(maxDegree));
    if (maxDegree > 2) {
        console.log("The polynomial degree is strictly greater than 2, I can't solve.");
        return;
    }
    var a = coefficients.get(2) || 0;
    var b = coefficients.get(1) || 0;
    var c = coefficients.get(0) || 0;
    if (maxDegree === 0) {
        // Degree 0 case: C = 0 or C = SomeNumber
        if (Math.abs(c) < 1e-10) {
            console.log("Any real number is a solution.");
        }
        else {
            console.log("No solution.");
        }
    }
    else if (maxDegree === 1) {
        // Degree 1 case: Bx + C = 0 => x = -C/B
        var solution = -c / b;
        console.log("The solution is:\n".concat(solution, "."));
    }
    else if (maxDegree === 2) {
        // Degree 2 case: Ax^2 + Bx + C = 0 using the Quadratic Formula
        var discriminant = b * b - 4 * a * c;
        if (discriminant > 0) {
            console.log("Discriminant is strictly positive, the two solutions are:");
            var sol1 = (-b + Math.sqrt(discriminant)) / (2 * a);
            var sol2 = (-b - Math.sqrt(discriminant)) / (2 * a);
            console.log("".concat(sol1, "\n").concat(sol2));
        }
        else if (discriminant === 0) {
            console.log("Discriminant is zero, the solution is:");
            var sol = -b / (2 * a);
            console.log("".concat(sol));
        }
        else {
            console.log("Discriminant is strictly negative, the two complex solutions are:");
            var realPart = -b / (2 * a);
            var imaginaryPart = Math.sqrt(Math.abs(discriminant)) / (2 * a);
            console.log("".concat(realPart, " + ").concat(imaginaryPart, "i"));
            console.log("".concat(realPart, " - ").concat(imaginaryPart, "i"));
        }
    }
}
// Main execution logic
var args = process.argv.slice(2);
if (args.length === 0) {
    console.log("Error: No equation provided");
}
else {
    var inputEquation = args[0];
    var coefficients = parseEquation(inputEquation);
    // Display Reduced Form
    var reducedForm = "";
    var sortedDegrees = Array.from(coefficients.keys()).sort(function (a, b) { return a - b; });
    if (sortedDegrees.length === 0) {
        reducedForm = "0 * X^0";
    }
    else {
        for (var _i = 0, sortedDegrees_1 = sortedDegrees; _i < sortedDegrees_1.length; _i++) {
            var degree = sortedDegrees_1[_i];
            var coeff = coefficients.get(degree);
            if (reducedForm === "") {
                // First term, just display it
                reducedForm += "".concat(coeff, " * X^").concat(degree);
            }
            else {
                // Subsequent terms, add '+' or '-' based on sign
                if (coeff >= 0) {
                    reducedForm += " + ".concat(coeff, " * X^").concat(degree);
                }
                else {
                    // This handles negative numbers nicely in output, e.g., ' + -9.3 * X^2'
                    reducedForm += " + ".concat(coeff, " * X^").concat(degree);
                }
            }
        }
    }
    console.log("Reduced form: ".concat(reducedForm, " = 0"));
    solveEquation(coefficients);
}
