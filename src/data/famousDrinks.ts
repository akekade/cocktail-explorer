import type { Origin } from './drinks';

/**
 * Well-known drinks that aren't full recipes in the library (yet). They appear on the map as info cards
 * with an "Add to library" button. Origins follow the commonly told story; disputed ones carry a note.
 */
export interface FamousDrink {
  name: string;
  blurb: string;
  keySpirits: string[];
  origin: Origin;
}

export const FAMOUS_DRINKS: FamousDrink[] = [
  // ── Americas ──
  { name: 'Caesar', blurb: "Canada's national cocktail: vodka, Clamato, hot sauce and Worcestershire with a celery-salt rim. Created in Calgary in 1969.", keySpirits: ['Vodka'], origin: { country: 'CA', place: 'Calgary' } },
  { name: 'Michelada', blurb: 'Mexican lager with lime, hot sauce and spices over ice, in a salted glass.', keySpirits: ['Lager'], origin: { country: 'MX' } },
  { name: 'Batanga', blurb: 'Tequila, lime and Mexican Coca-Cola in a salt-rimmed glass, stirred with the knife used to cut the lime.', keySpirits: ['Tequila'], origin: { country: 'MX', place: 'Tequila, Jalisco' } },
  { name: 'El Presidente', blurb: 'Aged rum, blanc vermouth, orange curaçao and grenadine. A Prohibition-era favorite in Havana.', keySpirits: ['Rum'], origin: { country: 'CU', place: 'Havana' } },
  { name: 'Canchánchara', blurb: 'Aguardiente, lime and honey, served in a clay cup. One of the oldest Cuban drinks.', keySpirits: ['Aguardiente'], origin: { country: 'CU', place: 'Trinidad' } },
  { name: 'Hemingway Daiquiri', blurb: 'A daiquiri with grapefruit and maraschino, made the way El Floridita served it to Hemingway.', keySpirits: ['White Rum'], origin: { country: 'CU', place: 'Havana' } },
  { name: 'Coquito', blurb: 'A creamy coconut and rum eggnog, served at Christmas.', keySpirits: ['Rum'], origin: { country: 'PR' } },
  { name: "Planter's Punch", blurb: 'Dark Jamaican rum, lime, sugar and bitters: "one of sour, two of sweet, three of strong, four of weak."', keySpirits: ['Jamaican Rum'], origin: { country: 'JM' } },
  { name: "Queen's Park Swizzle", blurb: 'Demerara rum, lime, sugar and mint over crushed ice, topped with Angostura. From the Queen\'s Park Hotel.', keySpirits: ['Demerara Rum'], origin: { country: 'TT', place: 'Port of Spain' } },
  { name: "Corn 'n' Oil", blurb: 'Blackstrap rum, falernum, lime and bitters. Dark, spiced and simple.', keySpirits: ['Rum', 'Falernum'], origin: { country: 'BB' } },
  { name: 'Goombay Smash', blurb: 'Coconut rum, dark rum, pineapple and orange juice. Created at Miss Emily\'s Blue Bee Bar on Green Turtle Cay.', keySpirits: ['Rum'], origin: { country: 'BS' } },
  { name: 'Mamajuana', blurb: 'Rum, red wine and honey soaked with tree bark and herbs.', keySpirits: ['Rum', 'Red Wine'], origin: { country: 'DO' } },
  { name: 'Macuá', blurb: "Nicaragua's national cocktail: white rum with guava, orange and lemon juice.", keySpirits: ['Rum'], origin: { country: 'NI' } },
  { name: 'Guaro Sour', blurb: 'A sour made with guaro, the local sugarcane spirit.', keySpirits: ['Guaro'], origin: { country: 'CR' } },
  { name: 'Refajo', blurb: 'Beer mixed with Colombiana, a sweet local soda, often with a shot of aguardiente.', keySpirits: ['Lager', 'Aguardiente'], origin: { country: 'CO' } },
  { name: 'Canelazo', blurb: 'A hot drink of aguardiente, cinnamon, sugar and naranjilla juice, made for the cold Andes.', keySpirits: ['Aguardiente'], origin: { country: 'EC' } },
  { name: 'Chilcano', blurb: 'Pisco, lime and ginger ale with bitters. Peru\'s favorite highball.', keySpirits: ['Pisco'], origin: { country: 'PE' } },
  { name: 'Chuflay', blurb: 'Singani (Bolivian grape brandy) with ginger ale or lemon-lime soda.', keySpirits: ['Singani'], origin: { country: 'BO' } },
  { name: 'Piscola', blurb: "Pisco and cola. Chile's most popular drink.", keySpirits: ['Pisco'], origin: { country: 'CL' } },
  { name: 'Terremoto', blurb: '"Earthquake": sweet pipeño wine with pineapple ice cream and a splash of fernet or grenadine.', keySpirits: ['White Wine'], origin: { country: 'CL', place: 'Santiago' } },
  { name: 'Batida', blurb: 'Cachaça blended with fruit juice, sweetened condensed milk or coconut milk.', keySpirits: ['Cachaça'], origin: { country: 'BR' } },
  { name: 'Fernet con Coca', blurb: "Fernet-Branca and Coca-Cola. Argentina's unofficial national drink, especially in Córdoba.", keySpirits: ['Fernet'], origin: { country: 'AR', place: 'Córdoba' } },
  { name: 'Medio y Medio', blurb: 'Half sparkling wine, half white wine, served very cold. From Café Roldós in Montevideo.', keySpirits: ['Sparkling Wine'], origin: { country: 'UY', place: 'Montevideo' } },

  // ── United States, by state ──
  { name: 'Sazerac', blurb: 'Rye, sugar and Peychaud\'s bitters in an absinthe-rinsed glass. The official cocktail of New Orleans.', keySpirits: ['Rye', 'Absinthe'], origin: { country: 'US', region: 'LA', place: 'New Orleans' } },
  { name: 'Ramos Gin Fizz', blurb: 'Gin, citrus, cream, egg white and orange-flower water, shaken for a very long time.', keySpirits: ['Gin'], origin: { country: 'US', region: 'LA', place: 'New Orleans' } },
  { name: 'Hurricane', blurb: "Rum and passion fruit, made famous at Pat O'Brien's in the French Quarter.", keySpirits: ['Rum'], origin: { country: 'US', region: 'LA', place: 'New Orleans' } },
  { name: 'Vieux Carré', blurb: 'Rye, cognac, sweet vermouth, Bénédictine and two bitters. Hotel Monteleone, 1930s.', keySpirits: ['Rye', 'Cognac'], origin: { country: 'US', region: 'LA', place: 'New Orleans' } },
  { name: 'Brandy Old Fashioned', blurb: 'Wisconsin makes its Old Fashioned with brandy, muddled fruit and a splash of soda.', keySpirits: ['Brandy'], origin: { country: 'US', region: 'WI' } },
  { name: 'Ranch Water', blurb: 'Tequila, lots of lime and Topo Chico mineral water. West Texas in a glass.', keySpirits: ['Tequila'], origin: { country: 'US', region: 'TX' } },
  { name: 'Frozen Margarita', blurb: 'The frozen margarita machine was invented in Dallas in 1971.', keySpirits: ['Tequila'], origin: { country: 'US', region: 'TX', place: 'Dallas' } },
  { name: 'Blue Hawaii', blurb: 'Rum, vodka, blue curaçao, pineapple and sweet-and-sour. Created at the Hilton Hawaiian Village in 1957.', keySpirits: ['Rum', 'Vodka'], origin: { country: 'US', region: 'HI', place: 'Honolulu' } },
  { name: 'Lava Flow', blurb: 'A strawberry daiquiri swirled into a piña colada.', keySpirits: ['Rum'], origin: { country: 'US', region: 'HI' } },
  { name: 'Long Island Iced Tea', blurb: 'Vodka, gin, rum, tequila and triple sec with lemon and cola.', keySpirits: ['Vodka', 'Gin', 'Rum', 'Tequila'], origin: { country: 'US', region: 'NY', place: 'Long Island', note: 'Kingsport, Tennessee also claims it.' } },
  { name: 'Brooklyn', blurb: 'Rye, dry vermouth, maraschino and Amer Picon. The Manhattan\'s neighbor.', keySpirits: ['Rye'], origin: { country: 'US', region: 'NY', place: 'Brooklyn' } },
  { name: 'Bronx', blurb: 'A Perfect Martini with orange juice, popular before Prohibition.', keySpirits: ['Gin'], origin: { country: 'US', region: 'NY', place: 'New York City' } },
  { name: 'Rum Runner', blurb: 'Rum with blackberry and banana liqueurs, grenadine and lime. From the Holiday Isle Tiki Bar.', keySpirits: ['Rum'], origin: { country: 'US', region: 'FL', place: 'Islamorada' } },
  { name: 'Zombie', blurb: "Three rums, falernum, lime, grapefruit and spice. Don the Beachcomber's famously strong tiki drink.", keySpirits: ['Rum'], origin: { country: 'US', region: 'CA', place: 'Hollywood' } },
  { name: 'Pisco Punch', blurb: 'Pisco with pineapple, lemon and gum syrup. The toast of Gold Rush San Francisco.', keySpirits: ['Pisco'], origin: { country: 'US', region: 'CA', place: 'San Francisco' } },
  { name: 'Ward Eight', blurb: 'Rye, lemon, orange and grenadine. Named for a Boston voting ward in 1898.', keySpirits: ['Rye'], origin: { country: 'US', region: 'MA', place: 'Boston' } },
  { name: 'Cape Codder', blurb: 'Vodka and cranberry juice with lime.', keySpirits: ['Vodka'], origin: { country: 'US', region: 'MA', place: 'Cape Cod' } },
  { name: 'Gin Rickey', blurb: 'Gin, lime and soda with no sugar. The official native cocktail of Washington, D.C.', keySpirits: ['Gin'], origin: { country: 'US', region: 'DC', place: 'Washington' } },
  { name: 'Lynchburg Lemonade', blurb: 'Tennessee whiskey, triple sec, sour mix and lemon-lime soda.', keySpirits: ['Tennessee Whiskey'], origin: { country: 'US', region: 'TN' } },
  { name: 'Fish House Punch', blurb: 'Rum, cognac, peach brandy, lemon and tea, from the 1732 State in Schuylkill fishing club.', keySpirits: ['Rum', 'Cognac'], origin: { country: 'US', region: 'PA', place: 'Philadelphia' } },
  { name: 'Last Word', blurb: 'Equal parts gin, green Chartreuse, maraschino and lime. Detroit Athletic Club, 1910s.', keySpirits: ['Gin', 'Chartreuse'], origin: { country: 'US', region: 'MI', place: 'Detroit' } },
  { name: 'Malört Shot', blurb: "Jeppson's Malört, a fiercely bitter wormwood liqueur. Chicago's rite of passage.", keySpirits: ['Malört'], origin: { country: 'US', region: 'IL', place: 'Chicago' } },
  { name: 'Bourbon Smash', blurb: 'Bourbon muddled with mint and lemon over crushed ice. The Julep\'s brighter cousin.', keySpirits: ['Bourbon'], origin: { country: 'US', region: 'KY' } },

  // ── Europe ──
  { name: "Pimm's Cup", blurb: "Pimm's No. 1 with lemonade, cucumber, mint and fruit. The drink of Wimbledon.", keySpirits: ["Pimm's"], origin: { country: 'GB', place: 'London' } },
  { name: 'Bramble', blurb: 'Gin, lemon and sugar over crushed ice with blackberry liqueur drizzled through. Dick Bradsell, 1984.', keySpirits: ['Gin'], origin: { country: 'GB', place: 'London' } },
  { name: 'Irish Coffee', blurb: 'Hot coffee, Irish whiskey and brown sugar under a layer of lightly whipped cream. First served at Foynes airbase in the 1940s.', keySpirits: ['Irish Whiskey'], origin: { country: 'IE', place: 'Foynes' } },
  { name: 'Kir Royale', blurb: 'Crème de cassis topped with Champagne. Named for a mayor of Dijon.', keySpirits: ['Champagne', 'Cassis'], origin: { country: 'FR', place: 'Burgundy' } },
  { name: 'Pastis', blurb: 'Anise spirit diluted with cold water until it turns cloudy. The drink of the Marseille café terrace.', keySpirits: ['Pastis'], origin: { country: 'FR', place: 'Marseille' } },
  { name: 'Bellini', blurb: "White peach purée and Prosecco. Created at Harry's Bar in Venice.", keySpirits: ['Prosecco'], origin: { country: 'IT', place: 'Venice' } },
  { name: 'Americano', blurb: 'Campari, sweet vermouth and soda. The Negroni\'s lighter ancestor.', keySpirits: ['Campari', 'Sweet Vermouth'], origin: { country: 'IT', place: 'Milan' } },
  { name: 'Hugo', blurb: 'Prosecco, elderflower syrup, mint and soda. A spritz from South Tyrol.', keySpirits: ['Prosecco'], origin: { country: 'IT', place: 'South Tyrol' } },
  { name: 'Kalimotxo', blurb: 'Red wine and cola, half and half. Basque Country party fuel.', keySpirits: ['Red Wine'], origin: { country: 'ES', place: 'Basque Country' } },
  { name: 'Tinto de Verano', blurb: 'Red wine with lemon soda over ice. What locals in Spain drink instead of sangria.', keySpirits: ['Red Wine'], origin: { country: 'ES' } },
  { name: 'Sangria', blurb: 'Red wine with chopped fruit, a little brandy and sugar.', keySpirits: ['Red Wine', 'Brandy'], origin: { country: 'ES' } },
  { name: 'Porto Tónico', blurb: 'White port and tonic over ice with an orange slice.', keySpirits: ['White Port'], origin: { country: 'PT', place: 'Porto' } },
  { name: 'Radler', blurb: 'Half lager, half lemon soda. Named for the cyclists of Bavaria.', keySpirits: ['Lager'], origin: { country: 'DE', place: 'Bavaria' } },
  { name: 'Beton', blurb: 'Becherovka and tonic with lemon.', keySpirits: ['Becherovka'], origin: { country: 'CZ' } },
  { name: 'Kopstootje', blurb: '"Little head-butt": a tulip glass of jenever sipped alongside a beer.', keySpirits: ['Jenever', 'Lager'], origin: { country: 'NL' } },
  { name: 'Szarlotka', blurb: 'Żubrówka bison-grass vodka with cloudy apple juice and cinnamon.', keySpirits: ['Bison Grass Vodka'], origin: { country: 'PL' } },
  { name: 'Fröccs', blurb: 'White wine with soda water, ordered by its exact ratio of wine to water.', keySpirits: ['White Wine'], origin: { country: 'HU' } },
  { name: 'Spritzer', blurb: 'White wine and sparkling water, called a G\'spritzter in Vienna.', keySpirits: ['White Wine'], origin: { country: 'AT', place: 'Vienna' } },
  { name: 'Long Drink (Lonkero)', blurb: 'Gin and grapefruit soda, created for the 1952 Helsinki Olympics.', keySpirits: ['Gin'], origin: { country: 'FI', place: 'Helsinki' } },
  { name: 'Glögg', blurb: 'Hot spiced wine with almonds and raisins, served at Christmas.', keySpirits: ['Red Wine'], origin: { country: 'SE' } },
  { name: 'Brennivín', blurb: 'Caraway-flavored spirit nicknamed "Black Death", drunk ice-cold with fermented shark.', keySpirits: ['Brennivín'], origin: { country: 'IS' } },
  { name: 'Ouzo', blurb: 'Anise spirit served with water and ice alongside meze.', keySpirits: ['Ouzo'], origin: { country: 'GR' } },
  { name: 'Rakı', blurb: 'Anise spirit, "lion\'s milk", diluted with water and served with meze and fish.', keySpirits: ['Rakı'], origin: { country: 'TR' } },

  // ── Africa, Middle East & Asia ──
  { name: 'Dawa', blurb: '"Medicine" in Swahili: vodka, lime and honey, stirred with a honey-coated stick.', keySpirits: ['Vodka'], origin: { country: 'KE', place: 'Nairobi' } },
  { name: 'Springbokkie', blurb: 'A layered shot of crème de menthe under Amarula, in the green and gold of the Springboks.', keySpirits: ['Crème de Menthe', 'Amarula'], origin: { country: 'ZA' } },
  { name: 'Arak', blurb: 'Grape and anise spirit mixed with water and ice. A staple of the Lebanese table.', keySpirits: ['Arak'], origin: { country: 'LB' } },
  { name: 'Feni', blurb: 'Spirit distilled from cashew fruit or coconut sap, often mixed with lime soda.', keySpirits: ['Feni'], origin: { country: 'IN', place: 'Goa' } },
  { name: 'Baijiu', blurb: 'Strong grain spirit drunk neat in tiny cups for toasts at banquets.', keySpirits: ['Baijiu'], origin: { country: 'CN' } },
  { name: 'Japanese Highball', blurb: 'Japanese whisky and very cold, highly carbonated soda, built in a chilled glass with care.', keySpirits: ['Japanese Whisky'], origin: { country: 'JP' } },
  { name: 'Chuhai', blurb: 'Shochu with soda and fruit juice (lemon is classic). Sold everywhere in cans.', keySpirits: ['Shochu'], origin: { country: 'JP' } },
  { name: 'Somaek', blurb: 'A shot of soju dropped into a glass of beer.', keySpirits: ['Soju', 'Lager'], origin: { country: 'KR' } },
  { name: 'Singapore Sling', blurb: 'Gin, cherry liqueur, Bénédictine, pineapple and lime. Raffles Hotel, around 1915.', keySpirits: ['Gin'], origin: { country: 'SG', place: 'Raffles Hotel' } },
];
