import CombatEvent from "./combatEvent";

class ProvokeExposeExpirationEvent extends CombatEvent {
    static type = "provokeExposeExpiration";

    constructor(time, source) {
        super(ProvokeExposeExpirationEvent.type, time);

        this.source = source;
    }
}

export default ProvokeExposeExpirationEvent;
