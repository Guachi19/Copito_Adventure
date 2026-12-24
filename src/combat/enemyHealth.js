// All standard robots share one durability rule, including respawns and summons.
// Bosses and destructible deployment capsules keep their own HP.
export const enemyHealth=kind=>typeof kind==="string"&&kind.startsWith("alcidesbot_")?6:3;
