<script lang="ts" setup>
import LatinPrayerSelector from "@/modules/app/components/molecules/prayers/LatinPrayerSelector.vue";
import {useSettingsStore} from "@/modules/app/stores/settingsStore.ts";

const settingsStore = useSettingsStore();
</script>

<template>
  <h4 class="title title-color">
    Salve Regina
  </h4>
  <p class="subtitle"><i>Antífona mariana, atribuida a Hermann de Reichenau</i></p>

  <LatinPrayerSelector/>

  <div v-if="settingsStore.settings.latinPrayers === 'es'" class="prayer-content">
    <p>
      Dios te salve, Reina y Madre de misericordia,<br/>
      vida, dulzura y esperanza nuestra: Dios te salve.<br/>
      A ti llamamos los desterrados hijos de Eva;<br/>
      a ti suspiramos, gimiendo y llorando<br/>
      en este valle de lágrimas.<br/>
      Ea, pues, Señora abogada nuestra,<br/>
      vuelve a nosotros esos tus ojos misericordiosos<br/>
      y, después de este destierro,<br/>
      muéstranos a Jesús,<br/>
      fruto bendito de tu vientre.<br/>
      ¡Oh clementísima, oh piadosa,<br/>
      oh dulce Virgen María!
    </p>
    <p>
      <span class="text-red">℣.</span> Ruega por nosotros, santa Madre de Dios.<br/>
      <span class="text-red">℟.</span> Para que seamos dignos de las promesas de nuestro Señor Jesucristo.
    </p>
  </div>
  <div v-else class="prayer-content">
    <p>
      Salve, Regína, Mater misericórdiæ,<br/>
      vita, dulcédo et spes nostra, salve.<br/>
      Ad te clamámus, éxsules fílii Hevæ.<br/>
      Ad te suspirámus, geméntes et flentes<br/>
      in hac lacrimárum valle.<br/>
      Eia ergo, advocáta nostra,<br/>
      illos tuos misericórdes óculos ad nos convérte;<br/>
      et Iesum, benedíctum fructum ventris tui,<br/>
      nobis post hoc exsílium osténde.<br/>
      O clemens, o pia, o dulcis Virgo María.
    </p>
    <p>
      <span class="text-red">℣.</span> Ora pro nobis, sancta Dei Génetrix.<br/>
      <span class="text-red">℟.</span> Ut digni efficiámur promissiónibus Christi.
    </p>
  </div>
</template>

<style scoped>
.prayer-content {
  padding-top: 1em;
}
</style>
