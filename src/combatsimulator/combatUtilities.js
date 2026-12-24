class CombatUtilities {
    static getTarget(enemies) {
        if (!enemies) {
            return null;
        }
        let target = enemies.find((enemy) => enemy.combatDetails.currentHitpoints > 0);

        return target ?? null;
    }

    static randomInt(min, max) {
        if (max < min) {
            let temp = min;
            min = max;
            max = temp;
        }

        let minCeil = Math.ceil(min);
        let maxFloor = Math.floor(max);

        if (Math.floor(min) == maxFloor) {
            return Math.floor((min + max) / 2 + Math.random());
        }

        let minTail = -1 * (min - minCeil);
        let maxTail = max - maxFloor;

        let balancedWeight = 2 * minTail + (maxFloor - minCeil);
        let balancedAverage = (maxFloor + minCeil) / 2;
        let average = (max + min) / 2;
        let extraTailWeight = (balancedWeight * (average - balancedAverage)) / (maxFloor + 1 - average);
        let extraTailChance = Math.abs(extraTailWeight / (extraTailWeight + balancedWeight));

        if (Math.random() < extraTailChance) {
            if (maxTail > minTail) {
                return Math.floor(maxFloor + 1);
            } else {
                return Math.floor(minCeil - 1);
            }
        }

        if (maxTail > minTail) {
            return Math.floor(min + Math.random() * (maxFloor + minTail - min + 1));
        } else {
            return Math.floor(minCeil - maxTail + Math.random() * (max - (minCeil - maxTail) + 1));
        }
    }

    static processAttack(source, target, abilityEffect = null, allowOverkill = true, isLastTarget = false) {
        let combatStyle = abilityEffect
            ? abilityEffect.combatStyleHrid
            : source.combatDetails.combatStats.combatStyleHrid;
        let damageType = abilityEffect ? abilityEffect.damageType : source.combatDetails.combatStats.damageType;

        let sourceAccuracyRating = 1;
        let sourceAutoAttackMaxDamage = 1;
        let targetEvasionRating = 1;

        switch (combatStyle) {
            case "/combat_styles/stab":
                sourceAccuracyRating = source.combatDetails.stabAccuracyRating;
                sourceAutoAttackMaxDamage = source.combatDetails.stabMaxDamage;
                targetEvasionRating = target.combatDetails.stabEvasionRating;
                break;
            case "/combat_styles/slash":
                sourceAccuracyRating = source.combatDetails.slashAccuracyRating;
                sourceAutoAttackMaxDamage = source.combatDetails.slashMaxDamage;
                targetEvasionRating = target.combatDetails.slashEvasionRating;
                break;
            case "/combat_styles/smash":
                sourceAccuracyRating = source.combatDetails.smashAccuracyRating;
                sourceAutoAttackMaxDamage = source.combatDetails.smashMaxDamage;
                targetEvasionRating = target.combatDetails.smashEvasionRating;
                break;
            case "/combat_styles/ranged":
                sourceAccuracyRating = source.combatDetails.rangedAccuracyRating;
                sourceAutoAttackMaxDamage = source.combatDetails.rangedMaxDamage;
                targetEvasionRating = target.combatDetails.rangedEvasionRating;
                break;
            case "/combat_styles/magic":
                sourceAccuracyRating = source.combatDetails.magicAccuracyRating;
                sourceAutoAttackMaxDamage = source.combatDetails.magicMaxDamage;
                targetEvasionRating = target.combatDetails.magicEvasionRating;
                break;
            case "/combat_styles/dragonbreath":
                sourceAccuracyRating = 10 + source.combatDetails.attackLevel;
                sourceAutoAttackMaxDamage = 10 + source.combatDetails.attackLevel;
                targetEvasionRating = 10 + target.combatDetails.defenseLevel;
                break;
            default:
                throw new Error("Unknown combat style: " + combatStyle);
        }

        let sourceDamageMultiplier = 1;
        let targetDamageMultiplier = 1;
        let sourceResistance = 0;
        let sourcePenetration = 0;
        let targetResistance = 0;
        let targetThornPower = 0;
        let targetPenetration = 0;
        let thornType;

        switch (damageType) {
            case "/damage_types/physical":
                sourceDamageMultiplier = 1 + source.combatDetails.combatStats.physicalAmplify;
                targetDamageMultiplier = 1 + target.combatDetails.combatStats.physicalAmplify;
                sourceResistance = source.combatDetails.totalArmor;
                sourcePenetration = source.combatDetails.combatStats.armorPenetration;
                targetResistance = target.combatDetails.totalArmor;
                targetThornPower = target.combatDetails.combatStats.physicalThorns;
                targetPenetration = target.combatDetails.combatStats.armorPenetration;
                thornType = "physicalThorns";
                break;
            case "/damage_types/water":
                sourceDamageMultiplier = 1 + source.combatDetails.combatStats.waterAmplify;
                targetDamageMultiplier = 1 + target.combatDetails.combatStats.waterAmplify;
                sourceResistance = source.combatDetails.totalWaterResistance;
                sourcePenetration = source.combatDetails.combatStats.waterPenetration;
                targetResistance = target.combatDetails.totalWaterResistance;
                targetThornPower = target.combatDetails.combatStats.elementalThorns;
                targetPenetration = target.combatDetails.combatStats.waterPenetration;
                thornType = "elementalThorns";
                break;
            case "/damage_types/nature":
                sourceDamageMultiplier = 1 + source.combatDetails.combatStats.natureAmplify;
                targetDamageMultiplier = 1 + target.combatDetails.combatStats.natureAmplify;
                sourceResistance = source.combatDetails.totalNatureResistance;
                sourcePenetration = source.combatDetails.combatStats.naturePenetration;
                targetResistance = target.combatDetails.totalNatureResistance;
                targetThornPower = target.combatDetails.combatStats.elementalThorns;
                targetPenetration = target.combatDetails.combatStats.naturePenetration;
                thornType = "elementalThorns";
                break;
            case "/damage_types/fire":
                sourceDamageMultiplier = 1 + source.combatDetails.combatStats.fireAmplify;
                targetDamageMultiplier = 1 + target.combatDetails.combatStats.fireAmplify;
                sourceResistance = source.combatDetails.totalFireResistance;
                sourcePenetration = source.combatDetails.combatStats.firePenetration;
                targetResistance = target.combatDetails.totalFireResistance;
                targetThornPower = target.combatDetails.combatStats.elementalThorns;
                targetPenetration = target.combatDetails.combatStats.firePenetration;
                thornType = "elementalThorns";
                break;
            case "/damage_types/dragonbreath":
                sourceDamageMultiplier = 1;
                sourceResistance = source.combatDetails.totalOverallResistance;
                sourcePenetration = 0;
                targetResistance = target.combatDetails.totalOverallResistance;
                let overallResistanceBuffBoost = target.getBuffBoost("/buff_types/dragonbreath_resistance");
                targetResistance += overallResistanceBuffBoost.flatBoost;
                targetThornPower = 0; 
                targetPenetration = 0;
                thornType = "";
                break;
            default:
                throw new Error("Unknown damage type: " + damageType);
        }

        let hitChance = 1;
        let critChance = 0;
        let isCrit = false;
        let bonusCritChance = source.combatDetails.combatStats.criticalRate;
        let bonusCritDamage = source.combatDetails.combatStats.criticalDamage;

        if (abilityEffect) {
            sourceAccuracyRating *= (1 + abilityEffect.bonusAccuracyRatio);
        }

        if (combatStyle != "/combat_styles/dragonbreath" && source.isWeakened) {
            sourceAccuracyRating = sourceAccuracyRating - (source.weakenPercentage * sourceAccuracyRating);
        }

        hitChance =
            Math.pow(sourceAccuracyRating, 1.4) /
            (Math.pow(sourceAccuracyRating, 1.4) + Math.pow(targetEvasionRating, 1.4));

        if (combatStyle == "/combat_styles/ranged") {
            critChance = 0.3 * hitChance;
        }

        critChance = critChance + bonusCritChance;

        let baseDamageFlat = abilityEffect ? abilityEffect.damageFlat : 0;
        let baseDamageRatio = abilityEffect ? abilityEffect.damageRatio : 1;

        let armorDamageRatioFlat = abilityEffect ? abilityEffect.armorDamageRatio * source.combatDetails.totalArmor : 0;

        let overallResistanceDamageRatioFlat = abilityEffect ? abilityEffect.overallResistanceDamageRatio * source.combatDetails.totalOverallResistance : 0;

        // Consistency only applies to auto attacks: min = max(normal min, consistency * max)
        let sourceMinDamage = sourceDamageMultiplier * (1 + baseDamageFlat + armorDamageRatioFlat + overallResistanceDamageRatioFlat);
        let sourceMaxDamage = sourceDamageMultiplier * (baseDamageRatio * sourceAutoAttackMaxDamage + baseDamageFlat + armorDamageRatioFlat + overallResistanceDamageRatioFlat);

        if (!abilityEffect && source.combatDetails.combatStats.consistency > 0) {
            sourceMinDamage = Math.max(sourceMinDamage, sourceMaxDamage * source.combatDetails.combatStats.consistency);
        }

        if (combatStyle == "/combat_styles/dragonbreath") {
            sourceMinDamage = sourceMaxDamage * 0.5;
        }

        if (Math.random() < critChance) {
            sourceMaxDamage = sourceMaxDamage * (1 + bonusCritDamage);
            sourceMinDamage = sourceMaxDamage;
            isCrit = true;
        }

        let damageRoll = CombatUtilities.randomInt(sourceMinDamage, sourceMaxDamage);
        // Task damage only applies against the current task monster
        if (target.isTaskMonster) {
            damageRoll *= (1 + source.combatDetails.combatStats.taskDamage);
        }
        damageRoll *= (1 + target.combatDetails.totalDamageTaken);
        if (!abilityEffect) {
            damageRoll += damageRoll * source.combatDetails.combatStats.autoAttackDamage;
        } else if (!abilityEffect.ignoreAbilityDamage) {
            damageRoll *= (1 + source.combatDetails.combatStats.abilityDamage);
        }

        if (source.combatDetails.combatStats.smite > 0) {
            let smiteRatio = Math.min(1, target.combatDetails.maxHitpoints / 10000);
            damageRoll *= (1 + source.combatDetails.combatStats.smite * smiteRatio);
        }

        if (source.combatDetails.combatStats.finisher > 0 && 
            (target.combatDetails.currentHitpoints <= target.combatDetails.maxHitpoints * 0.5)
        ) {
            damageRoll *= (1 + source.combatDetails.combatStats.finisher);
        }

        if (source.combatDetails.combatStats.mayhem > 0 && !abilityEffect && isLastTarget) {
            damageRoll *= (1 + 0.05);
        }

        let damageDone = 0;
        let overkillDamageDone = 0;
        let thornDamageDone = 0;

        let didHit = false;
        if (Math.random() < hitChance) {
            didHit = true;

            // Stored overkill damage from previous hits is added to this hit
            // (counts toward life steal and DoT). Abilities may only spend it on the first target of the cast.
            if (allowOverkill && source.overkillPool > 0) {
                overkillDamageDone = Math.min(Math.ceil(source.overkillPool), target.combatDetails.currentHitpoints);
                if (overkillDamageDone > 0) {
                    target.combatDetails.currentHitpoints -= overkillDamageDone;
                }
                source.overkillPool = 0;
            }

            let penetratedTargetResistance = targetResistance;

            let totalPenetration = sourcePenetration + (isCrit ? source.combatDetails.combatStats.shatter : 0);

            if (source.combatDetails.combatStats.pierce > 0 && !abilityEffect && isLastTarget) {
                totalPenetration += 0.1;
            }

            if (totalPenetration > 0 && targetResistance > 0) {
                penetratedTargetResistance = targetResistance / (1 + totalPenetration);
            }

            let targetDamageTakenRatio = 100 / (100 + penetratedTargetResistance);
            if (penetratedTargetResistance < 0) {
                targetDamageTakenRatio = (100 - penetratedTargetResistance) / 100;
            }

            let mitigatedDamage = Math.ceil(targetDamageTakenRatio * damageRoll);
            damageDone = Math.min(mitigatedDamage, target.combatDetails.currentHitpoints);
            target.combatDetails.currentHitpoints -= damageDone;

            if (source.combatDetails.combatStats.overkill > 0 && mitigatedDamage > damageDone) {
                source.overkillPool += (mitigatedDamage - damageDone) * source.combatDetails.combatStats.overkill;
            }
        }

        let targetCritChance = target.combatDetails.combatStats.criticalRate; // TODO ranged or not?
        let targetCritDamage = target.combatDetails.combatStats.criticalDamage;

        if (targetThornPower > 0.0 && targetResistance > -99.0) {
            let thornsIsCrit = targetCritChance > Math.random();

            let penetratedSourceResistance = sourceResistance;
            if (sourceResistance > 0) {
                penetratedSourceResistance = sourceResistance / (1 + targetPenetration + (thornsIsCrit ? target.combatDetails.combatStats.shatter : 0));
            }

            let sourceDamageTakenRatio = 100.0 / (100 + penetratedSourceResistance);
            if (penetratedSourceResistance < 0) {
                sourceDamageTakenRatio = (100 - penetratedSourceResistance) / 100;
            }

            let targetTaskDamageMultiplier = source.isTaskMonster ? 1.0 + target.combatDetails.combatStats.taskDamage : 1.0;
            let sourceDamageTakenMultiplier = 1.0 + source.combatDetails.totalDamageTaken;
            let targetSmiteMultiplier = 1.0 + target.combatDetails.combatStats.smite * Math.min(1, source.combatDetails.maxHitpoints / 10000);
            let targetDamageDoneMultiplier = targetTaskDamageMultiplier * sourceDamageTakenMultiplier * targetDamageMultiplier * targetSmiteMultiplier;

            let thornsMinDamage = 1;
            let thornsMaxDamage = targetDamageDoneMultiplier
                * target.combatDetails.defensiveMaxDamage
                * (1.0 + targetResistance / 100.0)
                * targetThornPower;

            if (thornsIsCrit) {
                thornsMaxDamage *= (1 + targetCritDamage);
                thornsMinDamage = thornsMaxDamage;
            }

            let thornsDamageRoll = CombatUtilities.randomInt(thornsMinDamage, thornsMaxDamage);

            let mitigatedThornsDamage = Math.ceil(sourceDamageTakenRatio * thornsDamageRoll);

            thornDamageDone = Math.min(mitigatedThornsDamage, source.combatDetails.currentHitpoints);
            source.combatDetails.currentHitpoints -= thornDamageDone;
        }

        let retaliationDamageDone = 0;
        if (target.combatDetails.combatStats.retaliation > 0) {
            let retaliationHitChance = 
                Math.pow(target.combatDetails.smashAccuracyRating, 1.4) /
                (Math.pow(target.combatDetails.smashAccuracyRating, 1.4) + Math.pow(source.combatDetails.smashEvasionRating, 1.4));

            if (retaliationHitChance > Math.random()) {
                let retaliationIsCrit = targetCritChance > Math.random();

                let sourceEffectiveArmor = source.combatDetails.totalArmor;
                if (sourceEffectiveArmor > 0) {
                    sourceEffectiveArmor = sourceEffectiveArmor / (1.0 + target.combatDetails.combatStats.armorPenetration + (retaliationIsCrit ? target.combatDetails.combatStats.shatter : 0));
                }

                let sourceDamageTakenRatio = 100.0 / (100.0 + sourceEffectiveArmor);
                if (sourceEffectiveArmor < 0) {
                    sourceDamageTakenRatio = (100.0 - sourceEffectiveArmor) / 100.0;
                }

                let targetTaskDamageMultiplier = source.isTaskMonster ? 1.0 + target.combatDetails.combatStats.taskDamage : 1.0;
                let sourceDamageTakenMultiplier = 1.0 + source.combatDetails.totalDamageTaken;
                let targetPhysicalAmplify = 1.0 + target.combatDetails.combatStats.physicalAmplify;
                let targetSmiteMultiplier = 1.0 + target.combatDetails.combatStats.smite * Math.min(1, source.combatDetails.maxHitpoints / 10000);
                let retaliationDamageMultiplier = targetTaskDamageMultiplier * sourceDamageTakenMultiplier * targetPhysicalAmplify * targetSmiteMultiplier;

                let premitigatedDamage = damageRoll;
                premitigatedDamage = Math.min(premitigatedDamage, target.combatDetails.defensiveMaxDamage * 5);

                let retaliationMinDamage = retaliationDamageMultiplier * target.combatDetails.combatStats.retaliation * premitigatedDamage;
                let retaliationMaxDamage = retaliationDamageMultiplier * target.combatDetails.combatStats.retaliation * (target.combatDetails.defensiveMaxDamage + premitigatedDamage);

                if (retaliationIsCrit) {
                    retaliationMaxDamage *= (1 + targetCritDamage);
                    retaliationMinDamage = retaliationMaxDamage;
                }

                let retaliationDamageRoll = CombatUtilities.randomInt(retaliationMinDamage, retaliationMaxDamage);
                let mitigatedRetaliationDamage = Math.ceil(sourceDamageTakenRatio * retaliationDamageRoll);
                retaliationDamageDone = Math.min(mitigatedRetaliationDamage, source.combatDetails.currentHitpoints);
                source.combatDetails.currentHitpoints -= retaliationDamageDone;
            }
        }

        let lifeStealHeal = 0;
        if (!abilityEffect && didHit && source.combatDetails.combatStats.lifeSteal > 0) {
            lifeStealHeal = source.addHitpoints(Math.floor(source.combatDetails.combatStats.lifeSteal * (damageDone + overkillDamageDone)));
        }

        let hpDrain = 0;
        if (abilityEffect && didHit && abilityEffect.hpDrainRatio > 0) {
            let healingAmplify = 1 + source.combatDetails.combatStats.healingAmplify;
            hpDrain = source.addHitpoints(Math.floor(abilityEffect.hpDrainRatio * damageDone * healingAmplify));
        }

        let manaLeechMana = 0;
        if (!abilityEffect && didHit && source.combatDetails.combatStats.manaLeech > 0) {
            manaLeechMana = source.addManapoints(Math.floor(source.combatDetails.combatStats.manaLeech * damageDone));
        }

        return { damageDone, overkillDamageDone, didHit, thornDamageDone, thornType, retaliationDamageDone, lifeStealHeal, hpDrain, manaLeechMana, isCrit};
    }

    static processHeal(source, abilityEffect, target) {
        if (abilityEffect.combatStyleHrid != "/combat_styles/magic") {
            throw new Error("Heal ability effect not supported for combat style: " + abilityEffect.combatStyleHrid);
        }

        let healingAmplify = 1 + source.combatDetails.combatStats.healingAmplify;
        let magicMaxDamage = source.combatDetails.magicMaxDamage;

        let baseHealFlat = abilityEffect.damageFlat;
        let baseHealRatio = abilityEffect.damageRatio;

        let minHeal = healingAmplify * (1 + baseHealFlat);
        let maxHeal = healingAmplify * (baseHealRatio * magicMaxDamage + baseHealFlat);

        let heal = this.randomInt(minHeal, maxHeal);
        let amountHealed = target.addHitpoints(heal);

        return amountHealed;
    }

    static processRevive(source, abilityEffect, target) {
        if (abilityEffect.combatStyleHrid != "/combat_styles/magic") {
            throw new Error("Heal ability effect not supported for combat style: " + abilityEffect.combatStyleHrid);
        }

        let healingAmplify = 1 + source.combatDetails.combatStats.healingAmplify;
        let magicMaxDamage = source.combatDetails.magicMaxDamage;

        let baseHealFlat = abilityEffect.damageFlat;
        let baseHealRatio = abilityEffect.damageRatio;

        let minHeal = healingAmplify * (1 + baseHealFlat);
        let maxHeal = healingAmplify * (baseHealRatio * magicMaxDamage + baseHealFlat);

        let heal = maxHeal;
        let amountHealed = target.addHitpoints(heal);
        target.combatDetails.currentManapoints = target.combatDetails.maxManapoints;
        target.clearCCs();

        // target.clearBuffs();

        return amountHealed;
    }

    static processSpendHp(source, abilityEffect) {
        let currentHp = source.combatDetails.currentHitpoints;
        let spendHpRatio = abilityEffect.spendHpRatio;

        let spentHp = Math.floor(currentHp * spendHpRatio);

        source.combatDetails.currentHitpoints -= spentHp;

        return spentHp;
    }

    static calculateTickValue(totalValue, totalTicks, currentTick) {
        let currentSum = Math.floor((currentTick * totalValue) / totalTicks);
        let previousSum = Math.floor(((currentTick - 1) * totalValue) / totalTicks);

        return currentSum - previousSum;
    }
}

export default CombatUtilities;
