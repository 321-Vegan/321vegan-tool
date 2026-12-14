// ============================================================ //
//                       MailGenerator                          //
// ============================================================ //

// --- Section 1 : Constantes & config par défaut --------------

const STORAGE_KEY='mail-templates'

const HANDLED_KEYS=['signature', 'subject', 'body']
const HANDLED_LANG=['fr', 'en']
const HANDLED_PB_TYPES=['simpleProblem', 'multiProblem', 'processProblem', 'custom']

const MANDATORY_PLACEHOLDERS=['USERNAME', 'NAME', 'EAN', 'PROBLEM_DESCRIPTION']
const OPTIONAL_PLACEHOLDERS=[]
const PLACEHOLDERS=[...MANDATORY_PLACEHOLDERS, ...OPTIONAL_PLACEHOLDERS]
const PLACEHOLDERS_REGEX=/%([A-Z_]+?)%/g

const DEFAULT_CONFIG={
	signature: 'user',
	subject: {
		fr: "Demande concernant le produit %NAME% code barre : %EAN%",
		en: "Request regarding the product %NAME% barcode: %EAN%",
	},
	body: {
		fr: {
			simpleProblem: `Bonjour,\n\nJe souhaiterais savoir si le produit %NAME% (code-barres %EAN%) est adapté à un régime alimentaire végétalien.\nEn effet, il contient l'ingrédient suivant : "%PROBLEM_DESCRIPTION%", un composant pouvant être d’origine animale ou végétale.\nPouvez-vous, s'il vous plait, m'indiquer s'il est d'origine animale ou non ?\n\nMerci d'avance pour votre retour.\n\nCordialement,\n%USERNAME%`,
			multiProblem: `Bonjour,\n\nJe souhaiterais savoir si le produit %NAME% (code-barres %EAN%) est adapté à un régime alimentaire végétalien.\nEn effet, il contient les ingrédients suivants : "%PROBLEM_DESCRIPTION%", des composants pouvant être d’origine animale ou végétale.\nPouvez-vous, s'il vous plait, m'indiquer s'ils sont d'origine animale ou non ?\n\nMerci d'avance pour votre retour.\n\nCordialement,\n%USERNAME%`,
			processProblem: `Bonjour,\n\nJe souhaite savoir si le produit %NAME% (code-barres %EAN%) est adapté à un régime alimentaire végétalien.\nMa question porte sur le procédé utilisé pour %PROBLEM_DESCRIPTION%.\nCe procédé implique-t-il l’utilisation d’animaux ou de sous-produits d’origine animale ?\n\nMerci par avance pour votre retour.\n\nCordialement,\n%USERNAME%`,
			// custom: null,
		},
		en: {
			simpleProblem: `Hello,\n\nI would like to know whether the product %NAME% (barcode %EAN%) is suitable for a vegan diet.\nIt contains the following ingredient: "%PROBLEM_DESCRIPTION%", which can be of either animal or plant origin.\nCould you please let me know whether it is of animal origin or not?\n\nThank you in advance for your reply.\n\nKind regards,\n%USERNAME%`,
			multiProblem: `Hello,\n\nI would like to know whether the product %NAME% (barcode %EAN%) is suitable for a vegan diet.\nIt contains the following ingredients: "%PROBLEM_DESCRIPTION%", which can be of either animal or plant origin.\nCould you please let me know whether they are of animal origin or not?\n\nThank you in advance for your reply.\n\nKind regards,\n%USERNAME%`,
			processProblem: `Hello,\n\nI would like to know whether the product %NAME% (barcode %EAN%) is suitable for a vegan diet.\nMy question concerns the process used for %PROBLEM_DESCRIPTION%.\nDoes this process involve the use of animals or animal by-products?\n\nThank you in advance for your reply.\n\nKind regards,\n%USERNAME%`,
			// custom: null,
		},
	}
}
// --- Section 2 : Helpers -------------------------------------

function safeParse(raw) {
	try {
		// TODO: check values validity
		const config = JSON.parse(raw)
		isValidTemplate(config)
		return config
	} catch {
		return null;
	}
}

function mergeDeep(base, override) {
	const result = { ...base };

	for (const key of Object.keys(override ?? {})) {
		const b = base[key];
		const o = override[key];

		if (typeof b === 'object' && typeof o === 'object')
			result[key] = mergeDeep(b, o);
		else
			result[key] = o
	}
	return result;
}

function extractPlaceholders(raw) {
	const reg = PLACEHOLDERS_REGEX
	const matches = [...raw.matchAll(reg)];

	return matches.map(m => m[1]);
}

function isValidTemplate(partialConfig) {
	if (typeof partialConfig !== 'object')
		throw Error("PartialConfig doit être un objet")
	const invalidKeys = Object.keys(partialConfig).filter((k)=> !HANDLED_KEYS.includes(k))

	if (invalidKeys.length > 0)
		throw Error(`La config a de mauvaises clés (${invalidKeys})`)
	if (partialConfig.subject === null)
		throw Error('"subject" ne peut pas être null')
	if (partialConfig.body === null)
		throw Error('"body" ne peut pas être null')
	if (partialConfig.signature && typeof partialConfig.signature !== 'string')
		throw Error(`La signature n'est pas une chaine de caractère.`)
	if (partialConfig.subject) {
		for (const [key, value] of Object.entries(partialConfig.subject)) {
			if (!HANDLED_LANG.includes(key))
				throw Error(`Langue "${key}" invalide pour l'objet`)
			else if (typeof value !== 'string')
				throw TypeError(`L'objet doit être une chaine de caractères (type reçu: \`${typeof value}\`)`)

			const placeholders = extractPlaceholders(value)
			const invalidPlaceholders = placeholders.filter((p) => !PLACEHOLDERS.includes(p))

			if (invalidPlaceholders.length > 0)
				throw Error(`Placeholder invalid (${invalidPlaceholders}).`);
		}
	}
	if (partialConfig.body) {
		for (const [key_lang, value_lang] of Object.entries(partialConfig.body)) {
			if (!HANDLED_LANG.includes(key_lang))
				throw Error(`Langue "${key_lang}" invalide pour le contenu du mail`)
			else if (typeof value_lang !== 'object')
				throw Error(`Le contenu de la langue "${key_lang}" doit être un objet`)

			for (const [key, value] of Object.entries(value_lang)) {
				if (value === null) continue; // custom sans template = état légitime
				if (!HANDLED_PB_TYPES.includes(key))
					throw Error(`Type de problème invalide (${key}).`)
				else if (typeof value !== 'string')
					throw Error(`Le template "${key}/${key_lang}" doit être une chaîne de caractères`)

				const placeholders = extractPlaceholders(value)
				const invalidPlaceholders = placeholders.filter((p) => !PLACEHOLDERS.includes(p))
				const missingPlaceholders = MANDATORY_PLACEHOLDERS.filter((p) => !placeholders.includes(p))

				if (invalidPlaceholders.length > 0)
					throw Error(`Placeholder invalide (${invalidPlaceholders}).`);
				else if (missingPlaceholders.length > 0)
					throw Error(`Placeholder manquant (${missingPlaceholders}).`);
			}
		}
	}
	return true;
}

function fillTemplate(template, params) {	
	if (template === null || typeof template !== 'string')
		throw Error("Le template choisi n'a pas le bon type/ n'existe pas.")
	return template.replace(PLACEHOLDERS_REGEX, (_, key) => {
		if (!Object.keys(params).includes(key))
			throw Error(`La valeur de "${key}" manquante`)
		return params[key];
	});
}



// --- Section 3 : Factory -------------------------------------

export function createMailGenerator() {
	let config = null;

	function loadConfig() {
		const storedConfig = safeParse(localStorage.getItem(STORAGE_KEY));
		config = mergeDeep(DEFAULT_CONFIG, storedConfig);
	}

	function getConfig() {
		return structuredClone(config);
	}

	function saveConfig(partial) {
		isValidTemplate(partial);
		config = mergeDeep(config, partial);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
	}

	function generate({lang, problemType, ...params}) {
		// Error management
		if (!HANDLED_PB_TYPES.includes(problemType))
			throw Error(`Type de problème invalide '${problemType}'.`);
		else if (!HANDLED_LANG.includes(lang))
			throw Error(`Langue '${lang}' n'est pas acceptée.`)

		// Fill templates
		return {
			subject: fillTemplate(config.subject[lang], params),
			body: fillTemplate(
				config.body[lang][problemType],
				{ ...params, USERNAME: config.signature }
			)
		}
	}

	return { loadConfig, saveConfig, generate, getConfig }
}
