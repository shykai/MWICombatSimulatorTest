import Ability from "./ability";
import CombatUnit from "./combatUnit";
import Consumable from "./consumable";
import Equipment from "./equipment";
import HouseRoom from "./houseRoom";
import LabyrinthUpgrade from "./labyrinthUpgrade";
import GuildBuff from "./guildBuff";
import Achievement from "./achievement";
import Talisman from "./talisman";

class Player extends CombatUnit {
    slottedTalismans = [];

    equipment = {
        "/equipment_types/head": null,
        "/equipment_types/body": null,
        "/equipment_types/legs": null,
        "/equipment_types/feet": null,
        "/equipment_types/hands": null,
        "/equipment_types/main_hand": null,
        "/equipment_types/two_hand": null,
        "/equipment_types/off_hand": null,
        "/equipment_types/pouch": null,
        "/equipment_types/back": null,
    };

    constructor() {
        super();

        this.isPlayer = true;
        this.hrid = "player";
    }

    static createFromDTO(dto) {
        let player = new Player();

        player.staminaLevel = dto.staminaLevel;
        player.intelligenceLevel = dto.intelligenceLevel;
        player.attackLevel = dto.attackLevel;
        player.meleeLevel = dto.meleeLevel;
        player.defenseLevel = dto.defenseLevel;
        player.rangedLevel = dto.rangedLevel;
        player.magicLevel = dto.magicLevel;

        player.hrid = dto.hrid;

        for (const [key, value] of Object.entries(dto.equipment)) {
            player.equipment[key] = value ? Equipment.createFromDTO(value) : null;
        }

        player.slottedTalismans = (dto.slottedTalismans ?? []).map((talisman) =>
            Talisman.createFromDTO(talisman)
        );

        player.food = dto.food.map((food) => (food ? Consumable.createFromDTO(food) : null));
        player.drinks = dto.drinks.map((drink) => (drink ? Consumable.createFromDTO(drink) : null));
        player.abilities = dto.abilities.map((ability) => (ability ? Ability.createFromDTO(ability) : null));
        Object.entries(dto.houseRooms).forEach(houseRoom => {
            if (houseRoom[1] > 0) {
                player.houseRooms.push(new HouseRoom(houseRoom[0], houseRoom[1]))
            }
        });

        Object.entries(dto.labyrinthUpgrades ?? {}).forEach(labyrinthUpgrade => {
            if (labyrinthUpgrade[1] > 0) {
                player.labyrinthUpgrades.push(new LabyrinthUpgrade(labyrinthUpgrade[0], labyrinthUpgrade[1]))
            }
        });

        Object.entries(dto.guildBuffs ?? {}).forEach(guildBuff => {
            if (guildBuff[1] > 0) {
                player.guildBuffs.push(new GuildBuff(guildBuff[0], guildBuff[1]))
            }
        });

        player.achievements = new Achievement(dto.achievements);

        player.debuffOnLevelGap = dto.debuffOnLevelGap;

        return player;
    }

    updateCombatDetails() {
        if (this.equipment["/equipment_types/main_hand"]) {
            this.combatDetails.combatStats.combatStyleHrid =
                this.equipment["/equipment_types/main_hand"].getCombatStyle();
            this.combatDetails.combatStats.damageType = this.equipment["/equipment_types/main_hand"].getDamageType();
            this.combatDetails.combatStats.attackInterval =
                this.equipment["/equipment_types/main_hand"].getCombatStat("attackInterval");
            this.combatDetails.combatStats.primaryTraining = 
                this.equipment["/equipment_types/main_hand"].getPrimaryTraining();
        } else if (this.equipment["/equipment_types/two_hand"]) {
            this.combatDetails.combatStats.combatStyleHrid =
                this.equipment["/equipment_types/two_hand"].getCombatStyle();
            this.combatDetails.combatStats.damageType = this.equipment["/equipment_types/two_hand"].getDamageType();
            this.combatDetails.combatStats.attackInterval =
                this.equipment["/equipment_types/two_hand"].getCombatStat("attackInterval");
            this.combatDetails.combatStats.primaryTraining = 
                this.equipment["/equipment_types/two_hand"].getPrimaryTraining();
        } else {
            this.combatDetails.combatStats.combatStyleHrid = "/combat_styles/smash";
            this.combatDetails.combatStats.damageType = "/damage_types/physical";
            this.combatDetails.combatStats.attackInterval = 3000000000;
            this.combatDetails.combatStats.primaryTraining = "/skills/melee";
        }

        if (this.equipment["/equipment_types/charm"]) {
            this.combatDetails.combatStats.focusTraining = this.equipment["/equipment_types/charm"].getFocusTraining();
        } else {
            this.combatDetails.combatStats.focusTraining = "";
        }

        if (this.equipment["/equipment_types/belt"]) {
            this.combatDetails.combatStats.talismanSlots =
                this.equipment["/equipment_types/belt"].getCombatStat("talismanSlots");
            this.combatDetails.combatStats.talismanPower =
                this.equipment["/equipment_types/belt"].getCombatStat("talismanPower");
        } else {
            this.combatDetails.combatStats.talismanSlots = 0;
            this.combatDetails.combatStats.talismanPower = 0;
        }

        let activeTalismans = this.slottedTalismans.filter(
            (talisman) => talisman.slotIndex <= this.combatDetails.combatStats.talismanSlots
        );
        let activeModifierPositions = Talisman.getActiveModifierPositions(
            activeTalismans.map((talisman) => talisman.modifiers)
        );

        let talismanCombatStats = {};
        activeTalismans.forEach((talisman, talismanIndex) => {
            let stats = talisman.getCombatStats(
                this.combatDetails.combatStats.talismanPower,
                (modifier, modifierIndex) => activeModifierPositions.has(talismanIndex + ":" + modifierIndex)
            );
            Object.entries(stats).forEach(([key, value]) => {
                talismanCombatStats[key] = (talismanCombatStats[key] ?? 0) + value;
            });
        });

        [
            "stabAccuracy",
            "slashAccuracy",
            "smashAccuracy",
            "rangedAccuracy",
            "magicAccuracy",
            "stabDamage",
            "slashDamage",
            "smashDamage",
            "rangedDamage",
            "magicDamage",
            "defensiveDamage",
            "taskDamage",
            "physicalAmplify",
            "waterAmplify",
            "natureAmplify",
            "fireAmplify",
            "healingAmplify",
            "stabEvasion",
            "slashEvasion",
            "smashEvasion",
            "rangedEvasion",
            "magicEvasion",
            "armor",
            "waterResistance",
            "natureResistance",
            "fireResistance",
            "overallResistance",
            "maxHitpoints",
            "maxManapoints",
            "lifeSteal",
            "hpRegenPer10",
            "mpRegenPer10",
            "physicalThorns",
            "elementalThorns",
            "combatDropRate",
            "combatRareFind",
            "combatDropQuantity",
            "combatExperience",
            "criticalRate",
            "criticalDamage",
            "armorPenetration",
            "waterPenetration",
            "naturePenetration",
            "firePenetration",
            "abilityHaste",
            "tenacity",
            "manaLeech",
            "castSpeed",
            "threat",
            "parry",
            "mayhem",
            "pierce",
            "curse",
            "fury",
            "weaken",
            "ripple",
            "bloom",
            "blaze",
            "finisher",
            "smite",
            "shatter",
            "overkill",
            "echo",
            "fortify",
            "consistency",
            "attackSpeed",
            "foodHaste",
            "drinkConcentration",
            "autoAttackDamage",
            "abilityDamage",
            "staminaExperience",
            "intelligenceExperience",
            "attackExperience",
            "defenseExperience",
            "meleeExperience",
            "rangedExperience",
            "magicExperience",
            "retaliation",
            "damageTaken"
        ].forEach((stat) => {
            this.combatDetails.combatStats[stat] =
                Object.values(this.equipment)
                    .filter((equipment) => equipment != null)
                    .map((equipment) => equipment.getCombatStat(stat))
                    .reduce((prev, cur) => prev + cur, 0)
                + (talismanCombatStats[stat] ?? 0);
        });

        if (this.equipment["/equipment_types/pouch"]) {
            this.combatDetails.combatStats.foodSlots =
                1 + this.equipment["/equipment_types/pouch"].getCombatStat("foodSlots");
            this.combatDetails.combatStats.drinkSlots =
                1 + this.equipment["/equipment_types/pouch"].getCombatStat("drinkSlots");
        } else {
            this.combatDetails.combatStats.foodSlots = 1;
            this.combatDetails.combatStats.drinkSlots = 1;
        }

        super.updateCombatDetails();
    }
}

export default Player;
