import combatTriggerDependencyDetailMap from "./data/combatTriggerDependencyDetailMap.json";

class Trigger {
    constructor(dependencyHrid, conditionHrid, comparatorHrid, value = 0) {
        this.dependencyHrid = dependencyHrid;
        this.conditionHrid = conditionHrid;
        this.comparatorHrid = comparatorHrid;
        this.value = value;
        // Strength of the buff this cast would apply, filled in by the caster right
        // before the trigger is evaluated. Null keeps the legacy "no buff" behaviour.
        this.expectedStrength = null;
    }

    static createFromDTO(dto) {
        let trigger = new Trigger(dto.dependencyHrid, dto.conditionHrid, dto.comparatorHrid, dto.value);

        return trigger;
    }

    isActive(source, target, friendlies, enemies, currentTime) {
        if (combatTriggerDependencyDetailMap[this.dependencyHrid].isSingleTarget) {
            return this.isActiveSingleTarget(source, target, currentTime);
        } else {
            return this.isActiveMultiTarget(friendlies, enemies, currentTime);
        }
    }

    isActiveSingleTarget(source, target, currentTime) {
        let dependencyValue;
        switch (this.dependencyHrid) {
            case "/combat_trigger_dependencies/self":
                dependencyValue = this.getDependencyValue(source, currentTime);
                break;
            case "/combat_trigger_dependencies/targeted_enemy":
                if (!target) {
                    return false;
                }
                dependencyValue = this.getDependencyValue(target, currentTime);
                break;
            default:
                throw new Error("Unknown dependencyHrid in trigger: " + this.dependencyHrid);
        }

        return this.compareValue(dependencyValue);
    }

    isActiveMultiTarget(friendlies, enemies, currentTime) {
        let dependency;
        switch (this.dependencyHrid) {
            case "/combat_trigger_dependencies/all_allies":
                dependency = friendlies;
                break;
            case "/combat_trigger_dependencies/all_enemies":
                if (!enemies) {
                    return false;
                }
                dependency = enemies;
                break;
            default:
                throw new Error("Unknown dependencyHrid in trigger: " + this.dependencyHrid);
        }

        let dependencyValue;
        switch (this.conditionHrid) {
            case "/combat_trigger_conditions/number_of_active_units":
                dependencyValue = dependency.filter((unit) => unit.combatDetails.currentHitpoints > 0).length;
                break;
            case "/combat_trigger_conditions/number_of_dead_units":
                dependencyValue = dependency.filter((unit) => unit.combatDetails.currentHitpoints <= 0).length;
                break;
            case "/combat_trigger_conditions/lowest_hp_percentage":
                dependencyValue = dependency.filter((unit) => unit.combatDetails.currentHitpoints > 0).reduce((prev, curr) => {
                    let currentHpPercentage = curr.combatDetails.currentHitpoints / curr.combatDetails.maxHitpoints;
                    return currentHpPercentage < prev ? currentHpPercentage : prev;
                }, 2) * 100;
                break;
            default:
                dependencyValue = dependency
                    .filter((unit) => unit.combatDetails.currentHitpoints > 0)
                    .map((unit) => this.getDependencyValue(unit, currentTime))
                    .reduce((prev, cur) => prev + cur, 0);
                break;
        }

        return this.compareValue(dependencyValue);
    }

    getDependencyValue(source, currentTime) {
        switch (this.conditionHrid) {
            case "/combat_trigger_conditions/berserk":
            case "/combat_trigger_conditions/frenzy":
            case "/combat_trigger_conditions/precision":
            case "/combat_trigger_conditions/vampirism":
            case "/combat_trigger_conditions/attack_coffee":
            case "/combat_trigger_conditions/defense_coffee":
            case "/combat_trigger_conditions/lucky_coffee":
            case "/combat_trigger_conditions/magic_coffee":
            case "/combat_trigger_conditions/melee_coffee":
            case "/combat_trigger_conditions/ranged_coffee":
            case "/combat_trigger_conditions/swiftness_coffee":
            case "/combat_trigger_conditions/wisdom_coffee":
            case "/combat_trigger_conditions/dragon_scale_coffee":
            case "/combat_trigger_conditions/ice_spear":
            case "/combat_trigger_conditions/puncture":
            case "/combat_trigger_conditions/frost_surge":
            case "/combat_trigger_conditions/elusiveness":
            case "/combat_trigger_conditions/channeling_coffee":
            case "/combat_trigger_conditions/fierce_aura":
            case "/combat_trigger_conditions/invincible_armor":
            case "/combat_trigger_conditions/invincible_fire_resistance":
            case "/combat_trigger_conditions/invincible_nature_resistance":
            case "/combat_trigger_conditions/invincible_water_resistance":
            case "/combat_trigger_conditions/provoke":
            case "/combat_trigger_conditions/taunt":
            case "/combat_trigger_conditions/crippling_slash":
            case "/combat_trigger_conditions/mana_spring":
            case "/combat_trigger_conditions/retribution":
            case "/combat_trigger_conditions/fracturing_impact":
            case "/combat_trigger_conditions/maim":
            case "/combat_trigger_conditions/curse":
            case "/combat_trigger_conditions/weaken":
                let buffHrid = "/buff_uniques";
                buffHrid += this.conditionHrid.slice(this.conditionHrid.lastIndexOf("/"));
                return this.getStrongestBuff(source, (buff) => buff.uniqueHrid == buffHrid);
            case "/combat_trigger_conditions/critical_aura":
            case "/combat_trigger_conditions/critical_coffee":
            case "/combat_trigger_conditions/intelligence_coffee":
            case "/combat_trigger_conditions/stamina_coffee":
            case "/combat_trigger_conditions/elemental_affinity":
            case "/combat_trigger_conditions/fury":
            case "/combat_trigger_conditions/guardian_aura":
            case "/combat_trigger_conditions/insanity":
            case "/combat_trigger_conditions/spike_shell":
            case "/combat_trigger_conditions/toxic_pollen":
            case "/combat_trigger_conditions/invincible":
            case "/combat_trigger_conditions/mystic_aura":
            case "/combat_trigger_conditions/pestilent_shot":
            case "/combat_trigger_conditions/smoke_burst":
            case "/combat_trigger_conditions/speed_aura":
            case "/combat_trigger_conditions/toughness":
            case "/combat_trigger_conditions/enrage":
                let buffPrefix = "/buff_uniques";
                buffPrefix += this.conditionHrid.slice(this.conditionHrid.lastIndexOf("/"));
                return this.getStrongestBuff(source, (buff) => buff.uniqueHrid.startsWith(buffPrefix));
            case "/combat_trigger_conditions/current_hp":
                return source.combatDetails.currentHitpoints;
            case "/combat_trigger_conditions/boss_status":
                return source.isBoss;
            case "/combat_trigger_conditions/current_mp":
                return source.combatDetails.currentManapoints;
            case "/combat_trigger_conditions/missing_hp":
                return source.combatDetails.maxHitpoints - source.combatDetails.currentHitpoints;
            case "/combat_trigger_conditions/missing_mp":
                return source.combatDetails.maxManapoints - source.combatDetails.currentManapoints;
            case "/combat_trigger_conditions/stun_status":
                // Replicate the game's behaviour of "stun status active" triggers activating
                // immediately after the stun has worn off
                return source.isStunned || source.stunExpireTime == currentTime;
            case "/combat_trigger_conditions/blind_status":
                return source.isBlinded || source.blindExpireTime == currentTime;
            case "/combat_trigger_conditions/silence_status":
                return source.isSilenced || source.silenceExpireTime == currentTime;
            case "/combat_trigger_conditions/charging_status":
                return source.isCharged;
            default:
                throw new Error("Unknown conditionHrid in trigger: " + this.conditionHrid);
        }
    }

    getStrongestBuff(source, matches) {
        // Buffs sharing a unique hrid are stored per caster, so pick the strongest
        // instance; this is the one whose value actually applies.
        let strongest = null;
        let strongestStrength = -1;
        for (const buff of Object.values(source.combatBuffs)) {
            if (!matches(buff)) {
                continue;
            }
            let strength = Math.abs(buff.ratioBoost ?? 0) + Math.abs(buff.flatBoost ?? 0);
            if (strength > strongestStrength) {
                strongest = buff;
                strongestStrength = strength;
            }
        }

        return strongest;
    }

    compareValue(dependencyValue) {
        switch (this.comparatorHrid) {
            case "/combat_trigger_comparators/greater_than_equal":
                return dependencyValue >= this.value;
            case "/combat_trigger_comparators/less_than_equal":
                return dependencyValue <= this.value;
            case "/combat_trigger_comparators/is_active":
                return !!dependencyValue;
            case "/combat_trigger_comparators/is_inactive":
                // expectedStrength is set by the caster for buff conditions: a buff that
                // is weaker than what this cast would apply counts as inactive so the
                // caster may upgrade it.
                if (this.expectedStrength != null) {
                    if (!dependencyValue || typeof dependencyValue !== "object") {
                        return true;
                    }
                    let currentStrength =
                        Math.abs(dependencyValue.ratioBoost ?? 0) + Math.abs(dependencyValue.flatBoost ?? 0);
                    return currentStrength < this.expectedStrength;
                }
                return !dependencyValue;
            default:
                throw new Error("Unknown comparatorHrid in trigger: " + this.comparatorHrid);
        }
    }
}

export default Trigger;
