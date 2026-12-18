<script lang="ts" setup>
import LatinPrayerSelector from "@/modules/app/components/molecules/prayers/LatinPrayerSelector.vue";
import {useSettingsStore} from "@/modules/app/stores/settingsStore.ts";

const settingsStore = useSettingsStore();
</script>

<template>
  <h4 class="title title-color">
    Sub tuum præsidium
  </h4>
  <p class="subtitle"><i>La oración mariana más antigua que se conoce</i></p>

  <LatinPrayerSelector/>

  <div v-if="settingsStore.settings.latinPrayers === 'es'" class="prayer-content">
    <p>
      Bajo tu amparo nos acogemos, santa Madre de Dios;<br/>
      no deseches las súplicas que te dirigimos en nuestras necesidades,<br/>
      antes bien, líbranos de todo peligro,<br/>
      ¡oh siempre Virgen, gloriosa y bendita!
    </p>
  </div>
  <div v-else class="prayer-content">
    <p>
      Sub tuum præsídium confúgimus,<br/>
      sancta Dei Génetrix.<br/>
      Nostras deprecatiónes ne despícias in necessitátibus,<br/>
      sed a perículis cunctis líbera nos semper,<br/>
      Virgo gloriósa et benedícta.
    </p>
  </div>
</template>

<style scoped>
.prayer-content {
  padding-top: 1em;
}
</style>
