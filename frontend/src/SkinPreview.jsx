
const weaponShapes = {
  "AK-47":
    "M15 50 L55 40 L95 43 L105 36 L210 36 L210 43 L295 43 L295 51 L215 51 L205 65 L165 65 L175 110 L153 110 L138 65 L120 65 L110 90 L95 86 L100 62 L55 58 L15 78 Z",

  "AWP":
    "M12 52 L70 42 L110 45 L220 45 L220 49 L310 49 L310 56 L215 56 L200 65 L145 65 L135 91 L120 91 L118 65 L70 62 L12 85 Z M120 28 H190 V38 H120 Z M135 38 H145 V45 H135 Z M170 38 H180 V45 H170 Z",

  "M4A4":
    "M15 42 H60 V49 H100 V35 H205 V44 H290 V52 H210 V65 H165 L170 102 H147 L140 65 H120 L110 90 H95 L100 64 H60 V73 H15 Z",

  "M4A1-S":
    "M15 42 H60 V49 H100 V35 H205 V44 H255 V39 H305 V57 H255 V52 H210 V65 H165 L170 102 H147 L140 65 H120 L110 90 H95 L100 64 H60 V73 H15 Z",

  "Desert Eagle":
    "M65 30 H260 V55 H175 L160 70 L145 117 H105 L118 65 H65 Z",

  "Glock-18":
    "M75 35 H245 V58 H160 L145 110 H105 L115 60 H75 Z",

  "Karambit":
    "M60 35 C140 15 240 35 260 100 C200 65 155 60 100 80 L75 90 L45 65 Z",

  "Butterfly Knife":
    "M20 55 L145 46 L290 62 L145 75 L20 70 Z M20 80 H135 V95 H20 Z"
};

function SkinPreview({ skin }) {
  const shape =
    weaponShapes[skin.weapon] || weaponShapes["AK-47"];

  return (
    <div className="skin-preview visual-preview">

      <span className="preview-token">
        #{skin.id}
      </span>

      <span className="preview-brand">
        SKINMARKET
      </span>

      <svg
        viewBox="0 0 320 140"
        className="weapon-image"
        role="img"
        aria-label={skin.weapon}
      >
        <path
          d={shape}
          fill="currentColor"
          opacity="0.85"
        />

        <path
          d={shape}
          fill="none"
          stroke="white"
          strokeWidth="1.2"
          opacity="0.35"
        />
      </svg>

      <span className="preview-weapon-name">
        {skin.weapon}
      </span>

    </div>
  );
}

export default SkinPreview;
