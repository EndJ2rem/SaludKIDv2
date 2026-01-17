// Tips data based on child's age according to "Libreta Integral de Salud"

export const tipsData = [
    // 0-6 months
    {
        id: 'lactancia',
        ageRange: { min: 0, max: 6 },
        category: 'alimentacion',
        icon: 'baby-bottle',
        color: '#4CAF50',
        title: 'Lactancia Materna Exclusiva',
        description: 'La leche materna es el mejor alimento para tu bebé durante los primeros 6 meses. Contiene todos los nutrientes necesarios y anticuerpos que lo protegen.',
        tips: [
            'Amamanta a demanda, cada vez que el bebé lo pida',
            'No es necesario dar agua, ni otros líquidos',
            'El calostro de los primeros días es muy importante',
            'Una buena posición evita grietas en el pezón'
        ]
    },
    {
        id: 'dormir_0_6',
        ageRange: { min: 0, max: 6 },
        category: 'sueno',
        icon: 'sleep',
        color: '#9C27B0',
        title: 'Posturas Seguras para Dormir',
        description: 'Coloca siempre a tu bebé boca arriba para dormir. Esta posición reduce significativamente el riesgo del síndrome de muerte súbita.',
        tips: [
            'Siempre boca arriba para dormir',
            'Colchón firme sin almohadas ni peluches',
            'No abrigar en exceso',
            'Evitar compartir cama con adultos'
        ]
    },
    {
        id: 'estimulacion_0_6',
        ageRange: { min: 0, max: 6 },
        category: 'desarrollo',
        icon: 'puzzle',
        color: '#FF9800',
        title: 'Estimulación Temprana Visual',
        description: 'Los primeros meses son cruciales para el desarrollo visual. Estimula a tu bebé con colores contrastantes y objetos en movimiento.',
        tips: [
            'Usa móviles con colores brillantes',
            'Haz contacto visual frecuente',
            'Mueve objetos lentamente frente a sus ojos',
            'Habla y canta mientras lo miras'
        ]
    },
    {
        id: 'vacunas_0_6',
        ageRange: { min: 0, max: 6 },
        category: 'salud',
        icon: 'needle',
        color: '#2196F3',
        title: 'Vacunación Oportuna',
        description: 'Las vacunas de los primeros meses protegen contra enfermedades graves. Sigue el esquema nacional de vacunación.',
        tips: [
            'BCG y Hepatitis B al nacer',
            'Pentavalente y antipolio a los 2, 4 y 6 meses',
            'Rotavirus a los 2 y 4 meses',
            'Lleva siempre el carné de vacunación'
        ]
    },

    // 6-12 months
    {
        id: 'alimentacion_6_12',
        ageRange: { min: 6, max: 12 },
        category: 'alimentacion',
        icon: 'food-apple',
        color: '#4CAF50',
        title: 'Alimentación Complementaria',
        description: 'A partir de los 6 meses, el bebé necesita alimentos adicionales a la leche materna. Comienza con papillas suaves.',
        tips: [
            'Inicia con un alimento nuevo cada 3 días',
            'Comienza con papillas de frutas y verduras',
            'Evita la sal, azúcar y miel antes del año',
            'Continúa con lactancia materna',
            'Aumenta gradualmente la textura'
        ]
    },
    {
        id: 'higiene_6_12',
        ageRange: { min: 6, max: 12 },
        category: 'higiene',
        icon: 'hand-wash',
        color: '#00BCD4',
        title: 'Lavado de Manos',
        description: 'Con la alimentación complementaria, la higiene es fundamental. Lava tus manos antes de preparar alimentos y alimentar al bebé.',
        tips: [
            'Lavado de manos antes de preparar comida',
            'Lavar frutas y verduras cuidadosamente',
            'Mantener utensilios del bebé limpios',
            'Lavar las manitos del bebé frecuentemente'
        ]
    },
    {
        id: 'gateo',
        ageRange: { min: 6, max: 12 },
        category: 'desarrollo',
        icon: 'baby-carriage',
        color: '#FF9800',
        title: 'Estimulación del Gateo',
        description: 'El gateo fortalece músculos y coordina ambos lados del cerebro. Coloca al bebé boca abajo para que practique.',
        tips: [
            'Tiempo boca abajo supervisado cada día',
            'Coloca juguetes a su alcance para motivarlo',
            'Gatea tú también, es un gran ejemplo',
            'No uses andadores, retrasan el desarrollo'
        ]
    },
    {
        id: 'dientes_6_12',
        ageRange: { min: 6, max: 12 },
        category: 'salud',
        icon: 'tooth',
        color: '#E91E63',
        title: 'Primeros Dientes',
        description: 'Entre los 6 y 12 meses aparecen los primeros dientes. Cuida la higiene bucal desde el inicio.',
        tips: [
            'Limpia las encías con gasa húmeda',
            'Usa cepillo suave cuando salgan dientes',
            'No dejes dormir al bebé con biberón',
            'Ofrece mordedores fríos para las molestias'
        ]
    },

    // 1-2 years
    {
        id: 'alimentacion_1_2',
        ageRange: { min: 12, max: 24 },
        category: 'alimentacion',
        icon: 'silverware-fork-knife',
        color: '#4CAF50',
        title: 'Alimentación Sólida',
        description: 'Tu hijo ya puede comer casi de todo. Es el momento de establecer buenos hábitos alimenticios.',
        tips: [
            'Ofrece variedad de alimentos en cada comida',
            'Evita dulces y comida chatarra',
            'Deja que explore la comida con sus manos',
            'Come en familia, eres su ejemplo',
            'Respeta cuando diga que ya no quiere más'
        ]
    },
    {
        id: 'lenguaje_1_2',
        ageRange: { min: 12, max: 24 },
        category: 'desarrollo',
        icon: 'chat',
        color: '#FF9800',
        title: 'Desarrollo del Lenguaje',
        description: 'Entre 1 y 2 años aparecen las primeras palabras. Estimula su lenguaje hablándole constantemente.',
        tips: [
            'Nombra objetos y acciones constantemente',
            'Lee cuentos cortos con imágenes',
            'Canta canciones infantiles juntos',
            'Evita el uso excesivo de pantallas',
            'Celebra cada palabra nueva'
        ]
    },
    {
        id: 'accidentes_1_2',
        ageRange: { min: 12, max: 24 },
        category: 'seguridad',
        icon: 'shield-home',
        color: '#F44336',
        title: 'Prevención de Accidentes',
        description: 'Los niños de esta edad exploran todo. Adapta tu hogar para prevenir accidentes.',
        tips: [
            'Protege enchufes y escaleras',
            'Guarda medicinas y productos tóxicos alto',
            'No dejes objetos pequeños a su alcance',
            'Nunca lo dejes solo en el agua',
            'Usa protectores en esquinas de muebles'
        ]
    },
    {
        id: 'autonomia_1_2',
        ageRange: { min: 12, max: 24 },
        category: 'desarrollo',
        icon: 'walk',
        color: '#9C27B0',
        title: 'Primeros Pasos de Autonomía',
        description: 'Fomenta su independencia dejándolo hacer cosas por sí mismo con supervisión.',
        tips: [
            'Deja que coma solo aunque se ensucie',
            'Permite que elija entre dos opciones',
            'Anímalo a caminar, evita cargarlo siempre',
            'Celebra sus logros, por pequeños que sean'
        ]
    },

    // 2-5 years
    {
        id: 'socializacion',
        ageRange: { min: 24, max: 60 },
        category: 'desarrollo',
        icon: 'account-group',
        color: '#FF9800',
        title: 'Socialización',
        description: 'Es importante que tu hijo interactúe con otros niños. Esto desarrolla habilidades sociales fundamentales.',
        tips: [
            'Organiza juegos con otros niños',
            'Enséñale a compartir y esperar turnos',
            'Valida sus emociones, ayúdalo a nombrarlas',
            'Establece límites claros con amor',
            'El juego es su forma de aprender'
        ]
    },
    {
        id: 'higiene_2_5',
        ageRange: { min: 24, max: 60 },
        category: 'higiene',
        icon: 'toothbrush',
        color: '#00BCD4',
        title: 'Hábitos de Higiene',
        description: 'Establece rutinas de higiene que mantendrá toda su vida. El lavado de dientes es fundamental.',
        tips: [
            'Cepillado de dientes 2 veces al día',
            'Usa pasta con flúor tamaño de un grano de arroz',
            'Supervisa el cepillado hasta los 6 años',
            'Lavado de manos antes de comer y después del baño',
            'Hazlo divertido con canciones'
        ]
    },
    {
        id: 'inicial',
        ageRange: { min: 24, max: 60 },
        category: 'educacion',
        icon: 'school',
        color: '#2196F3',
        title: 'Preparación para el Inicial',
        description: 'Prepara a tu hijo para su inicio escolar desarrollando habilidades básicas de forma divertida.',
        tips: [
            'Practica colores, formas y números jugando',
            'Fomenta la independencia para ir al baño',
            'Trabaja en seguir instrucciones simples',
            'Desarrolla tolerancia a separarse de ti',
            'Visita la escuela antes del primer día'
        ]
    },
    {
        id: 'alimentacion_2_5',
        ageRange: { min: 24, max: 60 },
        category: 'alimentacion',
        icon: 'food-variant',
        color: '#4CAF50',
        title: 'Alimentación Saludable',
        description: 'Continúa ofreciendo alimentos variados y nutritivos. Las preferencias alimenticias se forman ahora.',
        tips: [
            'Incluye frutas y verduras en cada comida',
            'Limita jugos y bebidas azucaradas',
            'Evita usar comida como premio o castigo',
            'Establece horarios fijos de comidas',
            'Involúcralo en la preparación de alimentos'
        ]
    },
    {
        id: 'pantallas_2_5',
        ageRange: { min: 24, max: 60 },
        category: 'desarrollo',
        icon: 'cellphone-off',
        color: '#795548',
        title: 'Uso de Pantallas',
        description: 'Limita el tiempo de pantallas y prioriza el juego activo y la interacción humana.',
        tips: [
            'Máximo 1 hora de pantallas al día',
            'Elige contenido educativo de calidad',
            'Acompaña mientras ve pantallas',
            'Sin pantallas durante las comidas',
            'Ninguna pantalla antes de dormir'
        ]
    }
];

// Get tips by age in months
export const getTipsByAge = (ageInMonths) => {
    return tipsData.filter(tip =>
        ageInMonths >= tip.ageRange.min && ageInMonths < tip.ageRange.max
    );
};

// Get age range label
export const getAgeRangeLabel = (ageInMonths) => {
    if (ageInMonths < 6) return '0-6 meses';
    if (ageInMonths < 12) return '6-12 meses';
    if (ageInMonths < 24) return '1-2 años';
    if (ageInMonths < 60) return '2-5 años';
    return 'Mayor de 5 años';
};

// Get all tips (for when no child is registered)
export const getAllTips = () => {
    return tipsData;
};

// Category info for UI
export const categoryInfo = {
    alimentacion: { label: 'Alimentación', icon: 'food-apple', color: '#4CAF50' },
    sueno: { label: 'Sueño', icon: 'sleep', color: '#9C27B0' },
    desarrollo: { label: 'Desarrollo', icon: 'puzzle', color: '#FF9800' },
    salud: { label: 'Salud', icon: 'heart-pulse', color: '#E91E63' },
    higiene: { label: 'Higiene', icon: 'hand-wash', color: '#00BCD4' },
    seguridad: { label: 'Seguridad', icon: 'shield-home', color: '#F44336' },
    educacion: { label: 'Educación', icon: 'school', color: '#2196F3' }
};
