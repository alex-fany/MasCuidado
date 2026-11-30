// Consejos breves revisados con fuentes de cuidado animal; no contienen dosis ni diagnósticos.
export const CARE_SOURCES = {
  "dogDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/diet"
  },
  "dogHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/environment"
  },
  "dogBehaviour": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/behaviour"
  },
  "dogHeat": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/dogs/health/heatstroke"
  },
  "catHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/cats/environment"
  },
  "catDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/cats/diet"
  },
  "catScratch": {
    "name": "Cornell Veterinary Medicine",
    "url": "https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feline-behavior-problems-destructive-behavior"
  },
  "rabbitDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/diet"
  },
  "rabbitHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/environment"
  },
  "rabbitHealth": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rabbits/health"
  },
  "hamsterHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rodents/hamsters/environment"
  },
  "hamsterDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rodents/hamsters/diet"
  },
  "hamsterBehaviour": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/rodents/hamsters/behaviour"
  },
  "birdHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/birds/environment"
  },
  "birdDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/birds/diet"
  },
  "birdHazards": {
    "name": "MSD Veterinary Manual",
    "url": "https://www.merckvetmanual.com/bird-owners/routine-care-and-safety-of-birds/household-hazards-for-pet-birds"
  },
  "reptileCare": {
    "name": "MSD Veterinary Manual",
    "url": "https://www.merckvetmanual.com/management-and-nutrition/nutrition-exotic-and-zoo-animals/nutrition-in-reptiles"
  },
  "reptileDiet": {
    "name": "MSD Veterinary Manual",
    "url": "https://www.merckvetmanual.com/management-and-nutrition/nutrition-exotic-and-zoo-animals/nutrition-in-turtles"
  },
  "reptileHygiene": {
    "name": "CDC",
    "url": "https://www.cdc.gov/healthy-pets/about/reptiles-and-amphibians.html"
  },
  "fishHome": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/fish/environment"
  },
  "fishDiet": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/fish/diet"
  },
  "fishHealth": {
    "name": "RSPCA",
    "url": "https://www.rspca.org.uk/adviceandwelfare/pets/fish/health"
  }
};

export const CARE_TIPS = {
  "Perro": [
    {"id": "perro-1", "source": "dogDiet", "text": {"es": "Mide su ración en lugar de llenar el plato a ojo; ajusta la cantidad a su edad, actividad y condición corporal.", "en": "Measure meals instead of filling the bowl by eye; match portions to age, activity and body condition.", "pt": "Meça as porções em vez de encher o pote a olho; ajuste à idade, atividade e condição corporal."}},
    {"id": "perro-2", "source": "dogDiet", "text": {"es": "Renueva su agua y lava el recipiente; comprueba que pueda beber también después del paseo.", "en": "Refresh the water and wash the bowl; make sure water is available after walks too.", "pt": "Troque a água e lave o recipiente; mantenha água disponível também após os passeios."}},
    {"id": "perro-3", "source": "dogHeat", "text": {"es": "Con calor, evita el ejercicio intenso y busca sombra y ventilación; nunca lo dejes dentro de un auto estacionado.", "en": "In hot weather, avoid strenuous exercise and provide shade and ventilation; never leave a dog in a parked car.", "pt": "No calor, evite exercícios intensos e ofereça sombra e ventilação; nunca deixe o cão em um carro estacionado."}},
    {"id": "perro-4", "source": "dogHome", "text": {"es": "Alterna el juego físico con juguetes de búsqueda adecuados para su tamaño, siempre en un espacio seguro.", "en": "Mix physical play with suitable search toys in a safe space.", "pt": "Alterne brincadeiras físicas com brinquedos de busca adequados ao tamanho, em um local seguro."}},
    {"id": "perro-5", "source": "dogHome", "text": {"es": "Revisa sus juguetes y mantén limpios los objetos que muerde; retira los que ya no sean seguros.", "en": "Check chew toys, keep them clean and remove any that are no longer safe.", "pt": "Confira os brinquedos de roer, mantenha-os limpos e retire os que não forem seguros."}},
    {"id": "perro-6", "source": "dogBehaviour", "text": {"es": "Premia la conducta que quieres repetir con juego o una recompensa; evita gritos y castigos.", "en": "Reward behaviour you want repeated with play or a treat; avoid shouting and punishment.", "pt": "Recompense o comportamento desejado com brincadeiras ou petiscos; evite gritos e castigos."}},
    {"id": "perro-7", "source": "dogHome", "text": {"es": "Deja una zona de descanso tranquila y seca donde pueda retirarse cuando quiera estar solo.", "en": "Provide a quiet, dry resting place where your dog can retreat.", "pt": "Ofereça um local de descanso tranquilo e seco onde o cão possa se recolher."}},
    {"id": "perro-8", "source": "dogHome", "text": {"es": "En el auto, utiliza una transportadora o un arnés de viaje bien ajustado; no lo lleves suelto.", "en": "Use a secure carrier or correctly fitted travel harness in the car, rather than letting your dog roam.", "pt": "No carro, use uma caixa de transporte segura ou um peitoral de viagem ajustado; não o deixe solto."}},
  ],
  "Gato": [
    {"id": "gato-1", "source": "catHome", "text": {"es": "Mantén el arenero limpio y accesible, separado de la comida y de su zona de descanso.", "en": "Keep the litter tray clean and accessible, away from food and resting areas.", "pt": "Mantenha a caixa de areia limpa e acessível, longe da comida e do descanso."}},
    {"id": "gato-2", "source": "catScratch", "text": {"es": "Coloca un rascador firme junto al lugar donde suele rascar; prueba orientación vertical u horizontal según su preferencia.", "en": "Place a stable scratching surface near favourite scratching spots; try vertical or horizontal options.", "pt": "Coloque um arranhador firme perto dos locais favoritos; teste opções verticais ou horizontais."}},
    {"id": "gato-3", "source": "catHome", "text": {"es": "Ofrece un lugar elevado y estable para observar y descansar, sin objetos que puedan caer.", "en": "Provide a stable elevated place to watch and rest, without objects that could fall.", "pt": "Ofereça um local elevado e firme para observar e descansar, sem objetos que possam cair."}},
    {"id": "gato-4", "source": "catHome", "text": {"es": "Déjale un escondite tranquilo y permite que salga por iniciativa propia, sin forzarlo a interactuar.", "en": "Provide a quiet hiding place and let your cat come out voluntarily.", "pt": "Ofereça um esconderijo tranquilo e deixe o gato sair por vontade própria."}},
    {"id": "gato-5", "source": "catDiet", "text": {"es": "Ofrece agua limpia; la leche de vaca no reemplaza el agua que necesita.", "en": "Offer clean water; cow’s milk does not replace drinking water.", "pt": "Ofereça água limpa; leite de vaca não substitui a água necessária."}},
    {"id": "gato-6", "source": "catDiet", "text": {"es": "Elige alimento completo para gatos y para su etapa de vida; la comida de perro no cubre sus necesidades.", "en": "Choose complete cat food for the right life stage; dog food does not meet a cat’s needs.", "pt": "Escolha alimento completo para gatos na fase de vida correta; ração de cão não atende às necessidades felinas."}},
    {"id": "gato-7", "source": "catHome", "text": {"es": "Reserva momentos de juego con juguetes adecuados y espacio para moverse; vivir dentro de casa también requiere actividad.", "en": "Make time for suitable toys and movement; indoor cats need activity too.", "pt": "Reserve momentos com brinquedos adequados e espaço para se mover; gatos de interior também precisam de atividade."}},
    {"id": "gato-8", "source": "catHome", "text": {"es": "Acostúmbralo a la transportadora con premios y paciencia.", "en": "Use rewards and patience to introduce the carrier.", "pt": "Use recompensas e paciência para apresentar a caixa de transporte."}},
  ],
  "Conejo": [
    {"id": "conejo-1", "source": "rabbitDiet", "text": {"es": "Mantén heno de buena calidad disponible; debe ser la base de su dieta, no un complemento ocasional.", "en": "Keep good-quality hay available; it should be the basis of the diet, not an occasional extra.", "pt": "Mantenha feno de boa qualidade disponível; ele deve ser a base da dieta, não um extra ocasional."}},
    {"id": "conejo-2", "source": "rabbitDiet", "text": {"es": "No rellenes continuamente los pellets: si desplazan al heno, revisa las porciones con su veterinario.", "en": "Do not constantly top up pellets; if they replace hay, review portions with your vet.", "pt": "Não reponha pellets continuamente; se substituírem o feno, reveja as porções com o veterinário."}},
    {"id": "conejo-3", "source": "rabbitDiet", "text": {"es": "Haz los cambios de dieta poco a poco y con orientación veterinaria; evita cambiar todo su alimento de un día a otro.", "en": "Change the diet gradually with veterinary guidance, rather than replacing all food overnight.", "pt": "Mude a dieta gradualmente com orientação veterinária, sem trocar toda a alimentação de uma vez."}},
    {"id": "conejo-4", "source": "rabbitHome", "text": {"es": "Protege cables y plantas del área de juego; ofrece materiales seguros para explorar y roer.", "en": "Protect cables and plants in the play area; offer safe items to explore and chew.", "pt": "Proteja cabos e plantas na área de brincadeiras; ofereça materiais seguros para explorar e roer."}},
    {"id": "conejo-5", "source": "rabbitHome", "text": {"es": "Dale espacio diario para correr, estirarse y ponerse de pie; una jaula pequeña no basta como hogar permanente.", "en": "Provide daily room to run, stretch and stand upright; a small cage is not a permanent home.", "pt": "Ofereça espaço diário para correr, se esticar e ficar em pé; uma gaiola pequena não é um lar permanente."}},
    {"id": "conejo-6", "source": "rabbitHome", "text": {"es": "Incluye refugios seguros donde pueda esconderse y descansar sin sentirse atrapado.", "en": "Provide safe shelters for hiding and resting without feeling trapped.", "pt": "Inclua abrigos seguros para se esconder e descansar sem se sentir preso."}},
    {"id": "conejo-7", "source": "rabbitHealth", "text": {"es": "Si deja de comer o hace menos heces de lo habitual, contacta a su veterinario de inmediato.", "en": "Contact your vet immediately if your rabbit stops eating or produces fewer droppings.", "pt": "Se parar de comer ou produzir menos fezes, entre em contato com o veterinário imediatamente."}},
    {"id": "conejo-8", "source": "rabbitHealth", "text": {"es": "Revisa a diario que la zona bajo la cola esté limpia y seca; suciedad o cambios requieren atención.", "en": "Check daily that the area under the tail is clean and dry; take notice of soiling or changes.", "pt": "Confira diariamente se a região sob a cauda está limpa e seca; observe sujeira ou alterações."}},
  ],
  "Hamster": [
    {"id": "hamster-1", "source": "hamsterHome", "text": {"es": "Ofrece una capa profunda de sustrato apropiado para que pueda excavar y construir túneles.", "en": "Provide a deep layer of suitable bedding for digging and burrowing.", "pt": "Ofereça uma camada profunda de substrato adequado para escavar e construir túneis."}},
    {"id": "hamster-2", "source": "hamsterHome", "text": {"es": "Evita algodón y rellenos que se deshilachan: sus fibras pueden enredarse en las patas.", "en": "Avoid cotton wool and fluffy nesting material; fibres can entangle limbs.", "pt": "Evite algodão e enchimentos que soltam fios; as fibras podem prender as patas."}},
    {"id": "hamster-3", "source": "hamsterHome", "text": {"es": "Coloca su refugio en un lugar tranquilo, protegido del sol directo y de ruidos constantes.", "en": "Place the shelter in a quiet spot away from direct sunlight and constant noise.", "pt": "Coloque o abrigo em um local tranquilo, longe do sol direto e de ruídos constantes."}},
    {"id": "hamster-4", "source": "hamsterBehaviour", "text": {"es": "Usa una rueda de superficie continua, sin barrotes y suficientemente amplia para correr con comodidad.", "en": "Choose a solid-surface wheel without open rungs, large enough for comfortable running.", "pt": "Escolha uma roda de superfície contínua, sem grades e ampla para correr confortavelmente."}},
    {"id": "hamster-5", "source": "hamsterBehaviour", "text": {"es": "Respeta su sueño durante el día; busca momentos de interacción cuando esté despierto por sí mismo.", "en": "Respect daytime sleep; interact when your hamster wakes naturally.", "pt": "Respeite o sono durante o dia; interaja quando o hamster acordar por conta própria."}},
    {"id": "hamster-6", "source": "hamsterBehaviour", "text": {"es": "Si sale del recinto, supervisa la exploración en una zona sin escapes y lejos de perros o gatos.", "en": "Supervise time outside the enclosure in an escape-proof area away from dogs and cats.", "pt": "Supervisione a exploração fora do recinto em uma área sem fugas e longe de cães e gatos."}},
    {"id": "hamster-7", "source": "hamsterDiet", "text": {"es": "Comprueba a diario que el bebedero deje salir agua y no tenga fugas ni obstrucciones.", "en": "Check daily that the drinking bottle works without leaks or blockages.", "pt": "Confira diariamente se o bebedouro libera água, sem vazamentos nem obstruções."}},
    {"id": "hamster-8", "source": "hamsterDiet", "text": {"es": "Retira restos de alimentos frescos antes de que se deterioren y evita cambios bruscos de dieta.", "en": "Remove fresh-food leftovers before they spoil and avoid sudden dietary changes.", "pt": "Retire sobras frescas antes que estraguem e evite mudanças bruscas na dieta."}},
  ],
  "Ave": [
    {"id": "ave-1", "source": "birdHazards", "text": {"es": "Mantén al ave lejos de aerosoles, perfumes y productos de limpieza en uso: su respiración es muy sensible.", "en": "Keep birds away from sprays, perfumes and cleaning fumes; their airways are very sensitive.", "pt": "Mantenha a ave longe de sprays, perfumes e vapores de limpeza; sua respiração é sensível."}},
    {"id": "ave-2", "source": "birdHazards", "text": {"es": "Antes de soltarla, cierra puertas y ventanas y evita el acceso a cocina, cables y recipientes abiertos con agua.", "en": "Before letting a bird out, close doors and windows and block kitchens, cables and open water containers.", "pt": "Antes de soltá-la, feche portas e janelas e bloqueie cozinha, cabos e recipientes abertos com água."}},
    {"id": "ave-3", "source": "birdHome", "text": {"es": "Apaga los ventiladores de techo antes de permitirle volar por la habitación.", "en": "Turn off ceiling fans before allowing your bird to fly in the room.", "pt": "Desligue ventiladores de teto antes de permitir que a ave voe no ambiente."}},
    {"id": "ave-4", "source": "birdHome", "text": {"es": "Ofrece perchas seguras de distintos grosores, con espacio para cambiar de apoyo y estirar las alas.", "en": "Provide safe perches of different thicknesses, with room to move and stretch wings.", "pt": "Ofereça poleiros seguros de várias espessuras, com espaço para se mover e esticar as asas."}},
    {"id": "ave-5", "source": "birdHome", "text": {"es": "No coloques perchas encima del agua o la comida; así evitas que caigan heces en los recipientes.", "en": "Do not place perches above food or water, where droppings could contaminate bowls.", "pt": "Não coloque poleiros sobre água ou comida, para evitar fezes nos recipientes."}},
    {"id": "ave-6", "source": "birdHome", "text": {"es": "Presenta juguetes nuevos poco a poco y deja espacio libre: la jaula no debe quedar saturada.", "en": "Introduce new toys gradually and leave free space instead of overcrowding the cage.", "pt": "Apresente brinquedos novos aos poucos e deixe espaço livre, sem lotar a gaiola."}},
    {"id": "ave-7", "source": "birdDiet", "text": {"es": "Si tienes un loro, no bases toda su dieta en semillas; consulta un plan adecuado para su especie.", "en": "For a parrot, do not rely entirely on seeds; ask about a species-appropriate diet.", "pt": "Se você tem um papagaio, não baseie toda a dieta em sementes; procure um plano adequado à espécie."}},
    {"id": "ave-8", "source": "birdDiet", "text": {"es": "En loros, ofrece oportunidades seguras de buscar su comida para enriquecer su rutina.", "en": "For parrots, provide safe opportunities to forage for food as enrichment.", "pt": "Para papagaios, ofereça oportunidades seguras de procurar comida como enriquecimento."}},
  ],
  "Tortuga": [
    {"id": "tortuga-1", "source": "reptileDiet", "text": {"es": "Identifica su especie antes de elegir alimento: las necesidades de una tortuga herbívora no son las de una omnívora.", "en": "Identify the species before choosing food; herbivorous and omnivorous turtles have different needs.", "pt": "Identifique a espécie antes de escolher alimentos; tartarugas herbívoras e onívoras têm necessidades diferentes."}},
    {"id": "tortuga-2", "source": "reptileCare", "text": {"es": "Revisa la distancia y vida útil de la lámpara UVB según fabricante y veterinario.", "en": "Check UVB lamp distance and replacement guidance with the manufacturer and vet.", "pt": "Confira a distância e a vida útil da lâmpada UVB com fabricante e veterinário."}},
    {"id": "tortuga-3", "source": "reptileCare", "text": {"es": "Mide la temperatura del recinto y ajusta las zonas cálida y fresca a su especie.", "en": "Measure enclosure temperature and match warm and cool areas to the species.", "pt": "Meça a temperatura do recinto e adapte as zonas quente e fresca à espécie."}},
    {"id": "tortuga-4", "source": "reptileCare", "text": {"es": "Protege los focos calientes para que no pueda tocarlos ni quemarse.", "en": "Guard hot lamps so your turtle cannot touch them and get burned.", "pt": "Proteja lâmpadas quentes para evitar contato e queimaduras."}},
    {"id": "tortuga-5", "source": "reptileCare", "text": {"es": "Consulta antes de añadir suplementos; sus necesidades dependen de la dieta y de la iluminación.", "en": "Ask before adding supplements; requirements depend on diet and lighting.", "pt": "Consulte antes de adicionar suplementos; as necessidades dependem da dieta e iluminação."}},
    {"id": "tortuga-6", "source": "reptileHygiene", "text": {"es": "Lávate las manos con agua y jabón después de tocarla o limpiar su recinto, aunque parezca sana.", "en": "Wash hands with soap after handling your turtle or its enclosure, even if it looks healthy.", "pt": "Lave as mãos com água e sabão após tocar a tartaruga ou seu recinto, mesmo se parecer saudável."}},
    {"id": "tortuga-7", "source": "reptileHygiene", "text": {"es": "Mantén la tortuga y sus utensilios lejos de la cocina y de las superficies donde preparas comida.", "en": "Keep turtles and their equipment away from kitchens and food preparation surfaces.", "pt": "Mantenha a tartaruga e seus utensílios longe da cozinha e das superfícies de preparo de alimentos."}},
    {"id": "tortuga-8", "source": "reptileHygiene", "text": {"es": "Limpia sus accesorios fuera de las zonas de preparación de alimentos y usa utensilios exclusivos.", "en": "Clean habitat equipment away from food preparation areas and use dedicated tools.", "pt": "Limpe os acessórios longe das áreas de preparo de alimentos e use utensílios exclusivos."}},
  ],
  "Pez": [
    {"id": "pez-1", "source": "fishHome", "text": {"es": "Mide amoníaco y nitritos con pruebas para acuario; el agua transparente también puede estar contaminada.", "en": "Test aquarium ammonia and nitrite; clear water can still be unsafe.", "pt": "Teste amônia e nitrito; água transparente também pode estar contaminada."}},
    {"id": "pez-2", "source": "fishHome", "text": {"es": "Antes de introducir peces en un acuario nuevo, completa el ciclado y verifica la calidad del agua.", "en": "Cycle a new aquarium and check water quality before adding fish.", "pt": "Complete a ciclagem e confira a qualidade da água antes de adicionar peixes."}},
    {"id": "pez-3", "source": "fishHome", "text": {"es": "Prepara el agua nueva con acondicionador adecuado y temperatura compatible antes de un cambio parcial.", "en": "Prepare replacement water with suitable conditioner and matching temperature before a partial change.", "pt": "Prepare a água nova com condicionador adequado e temperatura compatível antes de uma troca parcial."}},
    {"id": "pez-4", "source": "fishHome", "text": {"es": "Enjuaga el material del filtro con agua retirada del acuario, no directamente bajo el grifo.", "en": "Rinse filter media in removed aquarium water, not directly under the tap.", "pt": "Enxágue a mídia do filtro na água retirada do aquário, não diretamente na torneira."}},
    {"id": "pez-5", "source": "fishDiet", "text": {"es": "Elige alimento para su especie y forma de alimentarse; algunos peces necesitan comida que llegue al fondo.", "en": "Match food to the species and feeding level; some fish need sinking food.", "pt": "Escolha alimento para a espécie e o nível de alimentação; alguns peixes precisam de comida que afunde."}},
    {"id": "pez-6", "source": "fishDiet", "text": {"es": "Evita sobrealimentar y deja instrucciones de porciones a quien lo cuide durante tus ausencias.", "en": "Avoid overfeeding and leave portion instructions for anyone caring for your fish while you are away.", "pt": "Evite excesso de alimento e deixe instruções de porções para quem cuidar durante sua ausência."}},
    {"id": "pez-7", "source": "fishHealth", "text": {"es": "Si cambia su forma de nadar o respirar, revisa el agua y consulta a un veterinario de peces.", "en": "If swimming or breathing changes, check water quality and contact a fish vet.", "pt": "Se a natação ou respiração mudar, confira a água e consulte um veterinário de peixes."}},
    {"id": "pez-8", "source": "fishHealth", "text": {"es": "No elijas tratamientos solo por una foto: busca orientación para identificar la causa del problema.", "en": "Do not choose treatment from a photo alone; seek help to identify the cause.", "pt": "Não escolha tratamentos apenas por uma foto; procure orientação para identificar a causa."}},
  ],
  "Default": [
    {"id": "default-1", "source": null, "text": {"es": "Anota su especie exacta en tus registros antes de buscar cuidados; las necesidades varían entre animales del mismo grupo.", "en": "Record the exact species before looking up care; needs vary within broad animal groups.", "pt": "Anote a espécie exata antes de pesquisar cuidados; as necessidades variam dentro de cada grupo."}},
    {"id": "default-2", "source": null, "text": {"es": "Guarda en su cartilla las indicaciones recibidas en consulta para tenerlas a mano al organizar sus cuidados.", "en": "Keep veterinary instructions in the medical record so they are available when planning care.", "pt": "Guarde as orientações veterinárias na carteira para consultá-las ao organizar os cuidados."}},
    {"id": "default-3", "source": null, "text": {"es": "Si otra persona va a cuidarla, deja por escrito su rutina, alimento y contacto veterinario.", "en": "Leave written care routines, food instructions and veterinary contact details for a pet sitter.", "pt": "Deixe por escrito a rotina, alimentação e contato veterinário para quem for cuidar."}},
    {"id": "default-4", "source": null, "text": {"es": "Al registrar su peso, incluye fecha y unidad para poder comparar los datos sin confusiones.", "en": "Record the date and unit with each weight entry to avoid confusing comparisons.", "pt": "Ao registrar o peso, inclua data e unidade para comparar os dados sem confusão."}},
    {"id": "default-5", "source": null, "text": {"es": "Mantén a mano el contacto de un veterinario que atienda su especie, también para situaciones fuera de horario.", "en": "Keep contact details for a vet who treats the species, including out-of-hours care.", "pt": "Tenha o contato de um veterinário que atenda a espécie, inclusive fora do horário habitual."}},
    {"id": "default-6", "source": null, "text": {"es": "No apliques automáticamente los cuidados de otra especie; confirma qué necesita tu mascota.", "en": "Do not automatically apply care for another species; check what your pet needs.", "pt": "Não aplique automaticamente os cuidados de outra espécie; confirme as necessidades do seu pet."}},
    {"id": "default-7", "source": null, "text": {"es": "Anota cuándo empezó un cambio de apetito, actividad o heces para explicarlo con claridad en consulta.", "en": "Note when appetite, activity or droppings change so you can explain the timeline at a veterinary visit.", "pt": "Anote quando começou uma mudança no apetite, atividade ou fezes para explicar na consulta."}},
    {"id": "default-8", "source": null, "text": {"es": "Escribe recordatorios concretos, como la revisión indicada por su veterinario, con la mascota y la fecha correctas.", "en": "Write specific reminders, such as a vet-advised check, with the correct pet and date.", "pt": "Crie lembretes específicos, como uma revisão indicada pelo veterinário, com pet e data corretos."}},
  ],
};
