<template>
  <PrayerPage :alert="prayerAlert" :title="prayerTitle" :static-share-page="`popular-prayers/${prayerKey}`">
    <component :is="prayerComponent"/>
  </PrayerPage>
</template>

<script lang="ts" setup>
import {computed} from "vue";
import {useRoute} from "vue-router";
import PrayerPage from "@/modules/app/components/organism/PrayerPage.vue";
import RosariumComponent from "@/modules/app/components/molecules/prayers/RosariumComponent.vue";
import AngelusComponent from "@/modules/app/components/molecules/prayers/AngelusComponent.vue";
import ReginaCoeliComponent from "@/modules/app/components/molecules/prayers/ReginaCoeliComponent.vue";
import ChapletDivineMercyComponent from "@/modules/app/components/molecules/prayers/ChapletDivineMercyComponent.vue";
import LitaniesHumilityComponent from "@/modules/app/components/molecules/prayers/LitaniesHumilityComponent.vue";
import LitaniesHolyNameJesusComponent from "@/modules/app/components/molecules/prayers/LitaniesHolyNameJesusComponent.vue";
import SanMiguelComponent from "@/modules/app/components/molecules/prayers/SanMiguelComponent.vue";
import LitaniesSaintJosephComponent from "@/modules/app/components/molecules/prayers/LitaniesSaintJosephComponent.vue";
import PrayerSaintJosephComponent from "@/modules/app/components/molecules/prayers/PrayerSaintJosephComponent.vue";
import ActoContricionComponent from "@/modules/app/components/molecules/prayers/ActoContricionComponent.vue";
import CredoComponent from "@/modules/app/components/molecules/prayers/CredoComponent.vue";
import AlmaDeCristoComponent from "@/modules/app/components/molecules/prayers/AlmaDeCristoComponent.vue";
import ComunionEspiritualComponent from "@/modules/app/components/molecules/prayers/ComunionEspiritualComponent.vue";
import SagradaFamiliaComponent from "@/modules/app/components/molecules/prayers/SagradaFamiliaComponent.vue";
import AcordaosComponent from "@/modules/app/components/molecules/prayers/AcordaosComponent.vue";
import OracionEspirituSantoComponent from "@/modules/app/components/molecules/prayers/OracionEspirituSantoComponent.vue";
import ConsagracionCorazonJesusMariaComponent from "@/modules/app/components/molecules/prayers/ConsagracionCorazonJesusMariaComponent.vue";
import SonetoCristoCrucificadoComponent from "@/modules/app/components/molecules/prayers/SonetoCristoCrucificadoComponent.vue";
import ViaCrucisComponent from "@/modules/app/components/molecules/prayers/ViaCrucisComponent.vue";
import OracionSanJohnHenryNewmanComponent
  from "@/modules/app/components/molecules/prayers/OracionSanJohnHenryNewmanComponent.vue";
import CoronillaSanMiguelComponent
  from "@/modules/app/components/molecules/prayers/CoronillaSanMiguelComponent.vue";
import OracionSanJuanBoscoComponent
  from "@/modules/app/components/molecules/prayers/OracionSanJuanBoscoComponent.vue";
import OracionPadrePioComponent
  from "@/modules/app/components/molecules/prayers/OracionPadrePioComponent.vue";
import TreintenaSanJoseComponent
  from "@/modules/app/components/molecules/prayers/TreintenaSanJoseComponent.vue";
import SalveReginaComponent from "@/modules/app/components/molecules/prayers/SalveReginaComponent.vue";
import SubTuumPraesidioComponent from "@/modules/app/components/molecules/prayers/SubTuumPraesidioComponent.vue";
import AveMarisStellaComponent from "@/modules/app/components/molecules/prayers/AveMarisStellaComponent.vue";

const route = useRoute();

const prayers: Record<string, { title: string; component: any }> = {
  rosary: {title: "Rosario", component: RosariumComponent},
  angelus: {title: "Ángelus", component: AngelusComponent},
  "regina-coeli": {title: "Regina Coeli", component: ReginaCoeliComponent},
  "acordaos": {title: "Acordaos", component: AcordaosComponent},
  "salve-regina": {title: "Salve Regina", component: SalveReginaComponent},
  "sub-tuum-praesidium": {title: "Sub tuum præsidium", component: SubTuumPraesidioComponent},
  "ave-maris-stella": {title: "Ave Maris Stella", component: AveMarisStellaComponent},
  "chaplet-divine-mercy": {title: "Coronilla de la Divina Misericordia", component: ChapletDivineMercyComponent},
  "litanies-humility": {title: "Letanías de la Humildad", component: LitaniesHumilityComponent},
  "litanies-holy-name-jesus": {title: "Letanías del Santo Nombre de Jesús", component: LitaniesHolyNameJesusComponent},
  "san-miguel": {title: "San Miguel Arcángel", component: SanMiguelComponent},
  "litanies-saint-joseph": {title: "Letanías de San José", component: LitaniesSaintJosephComponent},
  "prayer-saint-joseph": {title: "Oración a San José", component: PrayerSaintJosephComponent},
  "acto-contricion": {title: "Acto de contrición", component: ActoContricionComponent},
  "credo": {title: "Credo", component: CredoComponent},
  "alma-de-cristo": {title: "Alma de Cristo", component: AlmaDeCristoComponent},
  "comunion-espiritual": {title: "Comunión espiritual", component: ComunionEspiritualComponent},
  "sagrada-familia": {title: "Oración a la Sagrada Familia", component: SagradaFamiliaComponent},
  "oracion-espiritu-santo": {title: "Secuencia de Pentecostés", component: OracionEspirituSantoComponent},
  "consagracion-corazon-jesus-maria": {title: "Consagración al Corazón de Jesús y María", component: ConsagracionCorazonJesusMariaComponent},
  "soneto-cristo-crucificado": {title: "Soneto a Cristo crucificado", component: SonetoCristoCrucificadoComponent},
  "via-crucis": {title: "Vía Crucis", component: ViaCrucisComponent},
  "oracion-san-john-henry-newman": {
    title: "Oración de San John Henry Newman",
    component: OracionSanJohnHenryNewmanComponent
  },
  "coronilla-san-miguel": {
    title: "Coronilla a San Miguel Arcángel",
    component: CoronillaSanMiguelComponent
  },
  "oracion-san-juan-bosco": {
    title: "Oración a San Juan Bosco",
    component: OracionSanJuanBoscoComponent
  },
  "oracion-padre-pio": {
    title: "Oración al Padre Pío de Pietrelcina",
    component: OracionPadrePioComponent
  },
  "treintena-san-jose": {
    title: "Treintena a San José",
    component: TreintenaSanJoseComponent
  },
};

const prayerKey = computed(() => route.params.prayer as string);
const prayerTitle = computed(() => prayers[prayerKey.value]?.title || "Oración");
const prayerComponent = computed(() => prayers[prayerKey.value]?.component);
// The Regina Coeli replaces the Angelus in Easter, so both offer the noon reminder
const prayerAlert = computed(() => ['angelus', 'regina-coeli'].includes(prayerKey.value) ? 'angelus' as const : undefined);
</script>
