<script lang="ts" setup>
import LatinPrayerSelector from "@/modules/app/components/molecules/prayers/LatinPrayerSelector.vue";
import {useSettingsStore} from "@/modules/app/stores/settingsStore.ts";

const settingsStore = useSettingsStore();
</script>

<template>
  <h4 class="title title-color">
    Ave Maris Stella
  </h4>
  <p class="subtitle"><i>Himno mariano, cantado tradicionalmente en Vísperas</i></p>

  <LatinPrayerSelector/>

  <div v-if="settingsStore.settings.latinPrayers === 'es'" class="prayer-content">
    <p>
      Dios te salve, estrella del mar,<br/>
      excelsa Madre de Dios<br/>
      y siempre Virgen,<br/>
      dichosa puerta del cielo.
    </p>
    <p>
      Tú, que recibiste de Gabriel<br/>
      aquel saludo,<br/>
      confírmanos en la paz,<br/>
      cambiando el nombre de Eva.
    </p>
    <p>
      Rompe las cadenas de los culpables,<br/>
      da luz a los ciegos,<br/>
      aleja nuestros males,<br/>
      pide para nosotros todo bien.
    </p>
    <p>
      Muéstrate Madre;<br/>
      reciba por ti nuestra súplica<br/>
      quien, nacido por nosotros,<br/>
      quiso ser hijo tuyo.
    </p>
    <p>
      Virgen sin igual,<br/>
      la más dulce entre todas,<br/>
      líbranos ya de nuestras culpas,<br/>
      haznos mansos y castos.
    </p>
    <p>
      Concédenos una vida pura,<br/>
      prepara un camino seguro,<br/>
      para que, viendo a Jesús,<br/>
      nos alegremos siempre contigo.
    </p>
    <p>
      Sea la alabanza a Dios Padre,<br/>
      la gloria al sumo Cristo,<br/>
      y al Espíritu Santo,<br/>
      un mismo honor a los tres. Amén.
    </p>
  </div>
  <div v-else class="prayer-content">
    <p>
      Ave, maris stella,<br/>
      Dei mater alma,<br/>
      atque semper virgo,<br/>
      felix cæli porta.
    </p>
    <p>
      Sumens illud «Ave»<br/>
      Gabriélis ore,<br/>
      funda nos in pace,<br/>
      mutans Evæ nomen.
    </p>
    <p>
      Solve vincla reis,<br/>
      profer lumen cæcis,<br/>
      mala nostra pelle,<br/>
      bona cuncta posce.
    </p>
    <p>
      Monstra te esse matrem,<br/>
      sumat per te precem<br/>
      qui pro nobis natus<br/>
      tulit esse tuus.
    </p>
    <p>
      Virgo singuláris,<br/>
      inter omnes mitis,<br/>
      nos culpis solútos<br/>
      mites fac et castos.
    </p>
    <p>
      Vitam præsta puram,<br/>
      iter para tutum,<br/>
      ut vidéntes Iesum<br/>
      semper collætémur.
    </p>
    <p>
      Sit laus Deo Patri,<br/>
      summo Christo decus,<br/>
      Spirítui Sancto<br/>
      honor, tribus unus. Amen.
    </p>
  </div>
</template>

<style scoped>
.prayer-content {
  padding-top: 1em;
}
</style>
