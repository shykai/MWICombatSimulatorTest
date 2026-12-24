import CombatEvent from "./combatEvent";

class AbilityCastEndEvent extends CombatEvent {
    static type = "abilityCastEndEvent";

    constructor(time, source, ability) {
        super(AbilityCastEndEvent.type, time);

        this.source = source;
        this.ability = ability;

        if (this.ability.isCharged) {
            this.source.isCharged = true;
        }
    }
}

export default AbilityCastEndEvent;