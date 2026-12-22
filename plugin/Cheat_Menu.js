// Cheat Menu NG, based on the RPG Maker MV Cheat Menu Plugin by emerladCoder
// https://github.com/emerladCoder/RPG-Maker-MV-Cheat-Menu-Plugin
// The original states no license; this file is not covered by the GPL. See NOTICE.md.
/////////////////////////////////////////////////
// Cheat Menu Plugin Class
/////////////////////////////////////////////////
// Check if already defined (allows game specific extensions to be loaded in any order)
if (typeof Cheat_Menu == "undefined") { Cheat_Menu = {}; }

Cheat_Menu.initialized = false;
Cheat_Menu.cheat_menu_open = false;
Cheat_Menu.overlay_openable = false;
Cheat_Menu.position = 1;
Cheat_Menu.menu_update_timer = null;

Cheat_Menu.cheat_selected = 0;
Cheat_Menu.cheat_selected_actor = 1;
Cheat_Menu.amounts = [1, 10, 100, 1000, 10000, 100000, 1000000];
Cheat_Menu.amount_index = 0;
Cheat_Menu.move_amounts = [0.5, 1, 1.5, 2];
Cheat_Menu.move_amount_index = 1;


Cheat_Menu.saved_positions = [{m: -1, x: -1, y: -1}, {m: -1, x: -1, y: -1}, {m: -1, x: -1, y: -1}];

Cheat_Menu.teleport_location = {m: 1, x: 0, y: 0};

Cheat_Menu.speed = null;
Cheat_Menu.speed_unlocked = true;
Cheat_Menu.speed_initialized = false;


/////////////////////////////////////////////////
// Initial values for reseting on new game/load
/////////////////////////////////////////////////

// Check if already defined (allows game specific extensions to be loaded in any order)
if (typeof Cheat_Menu.initial_values == "undefined") { Cheat_Menu.initial_values = {}; }


// All values below are the inital values for a new saved game
//	upon loading a saved game these values will be loaded from the
//	save game if possible overwriting the below values
//	Because of this all of these variables should be non recursive
Cheat_Menu.initial_values.position = 1;
Cheat_Menu.initial_values.cheat_selected = 1;
Cheat_Menu.initial_values.cheat_selected_actor = 1;
Cheat_Menu.initial_values.amount_index = 0;
Cheat_Menu.initial_values.move_amount_index = 1;
Cheat_Menu.initial_values.saved_positions = [{m: -1, x: -1, y: -1}, {m: -1, x: -1, y: -1}, {m: -1, x: -1, y: -1}];
Cheat_Menu.initial_values.teleport_location = {m: 1, x: 0, y: 0};
Cheat_Menu.initial_values.speed = null;
Cheat_Menu.initial_values.speed_unlocked = true;

// deep copy so that edits never reach the defaults
Cheat_Menu.reset_values = function() {
	for (var name in Cheat_Menu.initial_values) {
		Cheat_Menu[name] = JSON.parse(JSON.stringify(Cheat_Menu.initial_values[name]));
	}
};

/////////////////////////////////////////////////
// Cheat Functions
/////////////////////////////////////////////////

// enable god mode for an actor
Cheat_Menu.god_mode = function(actor) {
	if (actor instanceof Game_Actor && !(actor.god_mode)) {
		actor.god_mode = true;

		actor.gainHP_bkup = actor.gainHp;
		actor.gainHp = function(value) {
			value = this.mhp;
			this.gainHP_bkup(value);
		};

		actor.setHp_bkup = actor.setHp;
		actor.setHp = function(hp) {
			hp = this.mhp;
			this.setHp_bkup(hp);
		};

		actor.gainMp_bkup = actor.gainMp;
		actor.gainMp = function (value) {
			value = this.mmp;
			this.gainMp_bkup(value);
		};

		actor.setMp_bkup = actor.setMp;
		actor.setMp = function(mp) {
			mp = this.mmp;
			this.setMp_bkup(mp);
		};

		actor.gainTp_bkup = actor.gainTp;
		actor.gainTp = function (value) {
			value = this.maxTp();
			this.gainTp_bkup(value);
		};

		actor.setTp_bkup = actor.setTp;
		actor.setTp = function(tp) {
			tp = this.maxTp();
			this.setTp_bkup(tp);
		};

		actor.paySkillCost_bkup = actor.paySkillCost;
		actor.paySkillCost = function (skill) {
			// do nothing
		};

		actor.god_mode_interval = setInterval(function() {
			actor.gainHp(actor.mhp);
			actor.gainMp(actor.mmp);
			actor.gainTp(actor.maxTp());
		}, 100);
	}
};


// disable god mode for an actor
Cheat_Menu.god_mode_off = function(actor) {
	if (actor instanceof Game_Actor && actor.god_mode) {
		actor.god_mode = false;

		actor.gainHp = actor.gainHP_bkup;
		actor.setHp = actor.setHp_bkup;
		actor.gainMp = actor.gainMp_bkup;
		actor.setMp = actor.setMp_bkup;
		actor.gainTp = actor.gainTp_bkup;
		actor.setTp = actor.setTp_bkup;
		actor.paySkillCost = actor.paySkillCost_bkup;

		clearInterval(actor.god_mode_interval);
	}
};

// set all party hp
Cheat_Menu.set_party_hp = function(hp, alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setHp(hp);
		}
	}
};

// set all party mp
Cheat_Menu.set_party_mp = function(mp, alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setMp(mp);
		}
	}
};

// set all party tp
Cheat_Menu.set_party_tp = function(tp, alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setTp(tp);
		}
	}
};

// party full recover hp
Cheat_Menu.recover_party_hp = function(alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setHp(members[i].mhp);
		}
	}
};

// party full recover mp
Cheat_Menu.recover_party_mp = function(alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setMp(members[i].mmp);
		}
	}
};

// party max tp
Cheat_Menu.recover_party_tp = function(alive) {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		if ((alive && members[i]._hp != 0) || !alive) {
			members[i].setTp(members[i].maxTp());
		}
	}
};

// set all enemies hp
Cheat_Menu.set_enemy_hp = function(hp, alive) {
	var members = $gameTroop.members();
	for (var i = 0; i < members.length; i++) {
		if (members[i]) {
			if ((alive && members[i]._hp != 0) || !alive) {
				members[i].setHp(hp);
			}
		}
	}
};

// increase exp
Cheat_Menu.give_exp = function(actor, amount) {
	if (actor instanceof Game_Actor) {
		actor.gainExp(amount);
	}
};

// increase stat bonus
Cheat_Menu.give_stat = function(actor, stat_index, amount) {
	if (actor instanceof Game_Actor) {
		if (actor._paramPlus[stat_index] != undefined) {
			actor.addParam(stat_index, amount);
		}
	}
};

// increase gold
Cheat_Menu.give_gold = function(amount) {
	$gameParty.gainGold(amount);
};

// increase item count for party of item, by id
Cheat_Menu.give_item = function(item_id, amount) {
	if ($dataItems[item_id] != undefined) {
		$gameParty.gainItem($dataItems[item_id], amount);
	}
};

// increase weapon count for party of item, by id
Cheat_Menu.give_weapon = function(weapon_id, amount) {
	if ($dataWeapons[weapon_id] != undefined) {
		$gameParty.gainItem($dataWeapons[weapon_id], amount);
	}
};

// increase armor count for party of item, by id
Cheat_Menu.give_armor = function(armor_id, amount) {
	if ($dataArmors[armor_id] != undefined) {
		$gameParty.gainItem($dataArmors[armor_id], amount);
	}
};

// initialize speed hook for locking
Cheat_Menu.initialize_speed_lock = function() {
	if (!Cheat_Menu.speed_initialized) {
		Cheat_Menu.speed = $gamePlayer._moveSpeed;
		Object.defineProperty($gamePlayer, "_moveSpeed", {
			get: function() {return Cheat_Menu.speed;},
			set: function(newVal) {if(Cheat_Menu.speed_unlocked) {Cheat_Menu.speed = newVal;}}
		});
		Cheat_Menu.speed_initialized = true;
	}
};

// change player movement speed
Cheat_Menu.change_player_speed = function(amount) {
	Cheat_Menu.initialize_speed_lock();
	Cheat_Menu.speed += amount;
};

// toggle locking of player speed
Cheat_Menu.toggle_lock_player_speed = function(amount) {
	Cheat_Menu.initialize_speed_lock();
	Cheat_Menu.speed_unlocked = !Cheat_Menu.speed_unlocked;
};


// clear active states on an actor
Cheat_Menu.clear_actor_states = function(actor) {
	if (actor instanceof Game_Actor) {
		if (actor._states != undefined && actor._states.length > 0) {
			actor.clearStates();
		}
	}
};

// clear active states on party
Cheat_Menu.clear_party_states = function() {
	var members = $gameParty.allMembers();
	for (var i = 0; i < members.length; i++) {
		Cheat_Menu.clear_actor_states(members[i]);
	}
};

// change game variable value, by id
Cheat_Menu.set_variable = function(variable_id, value) {
	if ($dataSystem.variables[variable_id] != undefined && typeof $gameVariables.value(variable_id) == "number") {
		var new_value = $gameVariables.value(variable_id) + value;
		$gameVariables.setValue(variable_id, new_value);
	}
};

// toggle game switch value, by id
Cheat_Menu.toggle_switch = function(switch_id) {
	if ($dataSystem.switches[switch_id] != undefined) {
		$gameSwitches.setValue(switch_id, !$gameSwitches.value(switch_id));
	}
};

// Change location by map id, and x, y position
Cheat_Menu.teleport = function(map_id, x_pos, y_pos) {
	$gamePlayer.reserveTransfer(map_id, x_pos, y_pos, $gamePlayer.direction(), 0);
	$gamePlayer.setPosition(x_pos, y_pos);
};


/////////////////////////////////////////////////
// Building blocks
/////////////////////////////////////////////////
Cheat_Menu.style_css = document.createElement("link");
Cheat_Menu.style_css.rel = "stylesheet";
Cheat_Menu.style_css.href = "js/plugins/Cheat_Menu.css";
document.head.appendChild(Cheat_Menu.style_css);

Cheat_Menu.overlay = document.createElement("div");
Cheat_Menu.overlay.id = "cheat_menu";

// functions that bring the values on the open page up to date
Cheat_Menu.updaters = [];

// game text only ever goes through textContent, so it is never read as HTML
Cheat_Menu.element = function(tag, class_name, text, parent) {
	var element = document.createElement(tag);
	element.className = class_name;
	element.textContent = text;
	if (parent) {
		parent.appendChild(element);
	}
	return element;
};

// keep an element in step with the game; a box that is being typed in is left alone
Cheat_Menu.bind = function(element, read) {
	var update = function() {
		var value = String(read());
		if (element.tagName != "INPUT") {
			element.textContent = value;
		}
		else if (element !== document.activeElement) {
			element.value = value;
		}
	};
	Cheat_Menu.updaters.push(update);
	update();
};

Cheat_Menu.refresh = function() {
	Cheat_Menu.updaters.forEach(function(update) { update(); });
};

Cheat_Menu.button = function(parent, text, run, class_name) {
	var button = Cheat_Menu.element("button", class_name || "", text, parent);
	button.addEventListener("click", function() {
		run();
		SoundManager.playSystemSound(1);
		Cheat_Menu.refresh();
	});
	return button;
};

Cheat_Menu.toggle = function(parent, read, flip) {
	var button = Cheat_Menu.button(parent, "", flip, "toggle");
	Cheat_Menu.updaters.push(function() {
		var is_on = Boolean(read());
		button.className = is_on ? "toggle on" : "toggle";
		button.textContent = is_on ? "On" : "Off";
	});
	Cheat_Menu.updaters[Cheat_Menu.updaters.length - 1]();
	return button;
};

// text box applied with Enter
Cheat_Menu.text_box = function(parent, read, apply) {
	var input = Cheat_Menu.element("input", "", "", parent);
	input.type = "text";
	input.spellcheck = false;
	Cheat_Menu.bind(input, read);
	input.addEventListener("keydown", function(event) {
		if (event.key == "Enter") {
			apply(input.value);
			SoundManager.playSystemSound(1);
			input.blur();
			Cheat_Menu.refresh();
		}
	});
	return input;
};

/////////////////////////////////////////////////
// Pins
/////////////////////////////////////////////////
// page (and actor, on Stats) whose rows are being built
Cheat_Menu.building = "";
Cheat_Menu.building_actor = "";

// per game files beside notes.txt, read once; without Node they last as long as the game runs
Cheat_Menu.stores = {};

Cheat_Menu.store_path = function(name) {
	var path = require("path");
	return path.join(path.dirname(Cheat_Menu.notes_path(path, process.mainModule.filename)), name);
};

Cheat_Menu.load_store = function(name, empty) {
	var store = Cheat_Menu.stores[name];
	if (store) {
		return store;
	}
	store = Cheat_Menu.stores[name] = {data: empty, can_save: typeof require == "function"};
	if (store.can_save) {
		try {
			store.data = JSON.parse(require("fs").readFileSync(Cheat_Menu.store_path(name), "utf8"));
		}
		catch (error) {
			if (error.code != "ENOENT") {
				// keep the unreadable file for the player to repair
				store.can_save = false;
				console.error("Cheat menu could not read " + name + ": " + error.message);
			}
		}
	}
	return store;
};

Cheat_Menu.save_store = function(name) {
	var store = Cheat_Menu.stores[name];
	if (store.can_save) {
		try {
			require("fs").writeFileSync(Cheat_Menu.store_path(name), JSON.stringify(store.data), "utf8");
		}
		catch (error) {
			console.error("Cheat menu could not save " + name + ": " + error.message);
		}
	}
};

// keys of pinned rows, "page|actor|id"
Cheat_Menu.load_pins = function() {
	return Cheat_Menu.load_store("cheat_pins.json", []).data;
};

Cheat_Menu.is_pinned = function(key) {
	return Cheat_Menu.load_pins().indexOf(key) != -1;
};

Cheat_Menu.toggle_pin = function(key) {
	var pins = Cheat_Menu.load_pins();
	if (Cheat_Menu.is_pinned(key)) {
		pins.splice(pins.indexOf(key), 1);
	}
	else {
		pins.push(key);
	}
	Cheat_Menu.save_store("cheat_pins.json");
};

/////////////////////////////////////////////////
// Translations
/////////////////////////////////////////////////
// the player's own names, by row key
Cheat_Menu.translation = function(key) {
	return Cheat_Menu.load_store("cheat_translations.json", {}).data[key] || "";
};

Cheat_Menu.set_translation = function(key, text) {
	var names = Cheat_Menu.load_store("cheat_translations.json", {}).data;
	if (text.trim()) {
		names[key] = text.trim();
	}
	else {
		delete names[key];
	}
	Cheat_Menu.save_store("cheat_translations.json");
};

// every named entry that can be renamed, by row key
Cheat_Menu.all_names = function() {
	var names = {};
	var add = function(page, entries) {
		entries.forEach(function(entry) {
			names[page + "||" + entry.id] = entry.name;
		});
	};
	var named = function(list) {
		return Cheat_Menu.entries(list.map(function(name) { return {name: name}; }));
	};
	add("Items", Cheat_Menu.entries($dataItems));
	add("Weapons", Cheat_Menu.entries($dataWeapons));
	add("Armors", Cheat_Menu.entries($dataArmors));
	add("Variables", named($dataSystem.variables));
	add("Switches", named($dataSystem.switches));
	add("Teleport", Cheat_Menu.entries($dataMapInfos));
	var actor_field = function(field) {
		return Cheat_Menu.entries($dataActors.map(function(actor) { return actor && {name: actor[field]}; }));
	};
	add("Actors", actor_field("name"));
	add("Nicknames", actor_field("nickname"));
	add("Profiles", actor_field("profile"));
	add("Params", named($dataSystem.terms.params));
	return names;
};

// names per exported file, 0 for everything in one
Cheat_Menu.part_sizes = [0, 50, 100, 200];
Cheat_Menu.part_size_index = 0;

// the exchange file and its numbered parts
Cheat_Menu.names_files = function() {
	var folder = require("path").dirname(Cheat_Menu.store_path("cheat_names.json"));
	return require("fs").readdirSync(folder).filter(function(name) {
		return /^cheat_names(_\d+)?\.json$/.test(name);
	});
};

// entries of all the files together; a broken file throws
Cheat_Menu.read_names_files = function() {
	var entries = {};
	Cheat_Menu.names_files().forEach(function(name) {
		var part;
		try {
			part = JSON.parse(require("fs").readFileSync(Cheat_Menu.store_path(name), "utf8")).entries;
		}
		catch (error) {
			error.message = name + ": " + error.message;
			throw error;
		}
		Object.keys(part).forEach(function(key) {
			if (!entries[key] || part[key].translation) {
				entries[key] = part[key];
			}
		});
	});
	return entries;
};

// returns how many names were written
Cheat_Menu.export_names = function(part_size) {
	var filled = Cheat_Menu.read_names_files();
	var old_files = Cheat_Menu.names_files();
	var names = Cheat_Menu.all_names();
	var keys = Object.keys(names);
	var size = part_size || keys.length || 1;
	var written = [];
	for (var start = 0; start < keys.length; start += size) {
		var entries = {};
		keys.slice(start, start + size).forEach(function(key) {
			// keep translations that are in a file but not imported yet
			var pending = filled[key] ? filled[key].translation : "";
			entries[key] = {original: names[key], translation: pending || Cheat_Menu.translation(key)};
		});
		var file = {
			instructions: "Put an English translation of each original into its translation field. Do not change the keys or originals. Return the whole file as valid JSON.",
			entries: entries
		};
		var name = part_size ? "cheat_names_" + (written.length + 1) + ".json" : "cheat_names.json";
		require("fs").writeFileSync(Cheat_Menu.store_path(name), JSON.stringify(file, null, 1), "utf8");
		written.push(name);
	}
	old_files.forEach(function(name) {
		if (written.indexOf(name) == -1) {
			require("fs").unlinkSync(Cheat_Menu.store_path(name));
		}
	});
	return keys.length;
};

// returns how many translations were taken over
Cheat_Menu.import_names = function() {
	var entries = Cheat_Menu.read_names_files();
	var store = Cheat_Menu.load_store("cheat_translations.json", {});
	var count = 0;
	Object.keys(entries).forEach(function(key) {
		var text = entries[key].translation;
		if (/^(Items|Weapons|Armors|Variables|Switches|Teleport|Actors|Nicknames|Profiles|Params)\|\|\d+$/.test(key) && typeof text == "string" && text.trim()) {
			store.data[key] = text.trim();
			count++;
		}
	});
	Cheat_Menu.save_store("cheat_translations.json");
	return count;
};

Cheat_Menu.build_translations = function(body) {
	if (typeof require != "function") {
		Cheat_Menu.element("div", "note", "Bulk translation needs the desktop version of the game.", body);
		return;
	}
	Cheat_Menu.element("div", "note", "1. Export all names. 2. Ask an AI to fill in the translations, one file at a time. 3. Save each under the same name and import.", body);
	Cheat_Menu.element("div", "note", "Files: cheat_names*.json in " + require("path").dirname(Cheat_Menu.store_path("cheat_names.json")), body);
	Cheat_Menu.choices(Cheat_Menu.row(body, "Names per file"), Cheat_Menu.part_sizes.map(function(size) { return size ? String(size) : "All"; }),
		function() { return Cheat_Menu.part_size_index; }, function(index) { Cheat_Menu.part_size_index = index; });
	var actions = Cheat_Menu.element("div", "controls", "", body);
	var status = Cheat_Menu.element("div", "note", "", body);
	var run = function(action, message) {
		try {
			status.textContent = message.replace("#", action());
		}
		catch (error) {
			status.textContent = "Could not use the file: " + error.message;
		}
	};
	Cheat_Menu.button(actions, "Export names", function() { run(function() { return Cheat_Menu.export_names(Cheat_Menu.part_sizes[Cheat_Menu.part_size_index]); }, "Exported # names."); });
	Cheat_Menu.button(actions, "Import translations", function() { run(Cheat_Menu.import_names, "Imported # translations."); });
};

// the translation, unless the game or player has changed the value from its original
Cheat_Menu.shown_name = function(key, current, original) {
	return (current === original && Cheat_Menu.translation(key)) || current;
};

Cheat_Menu.actor_name = function(actor) {
	var id = actor.actorId();
	return Cheat_Menu.shown_name("Actors||" + id, actor.name(), $dataActors[id].name);
};

Cheat_Menu.copy_text = function(text) {
	var area = document.createElement("textarea");
	area.value = text;
	document.body.appendChild(area);
	area.select();
	document.execCommand("copy");
	area.remove();
};

Cheat_Menu.translate_url = function(text) {
	return "https://translate.google.com/?sl=auto&tl=en&op=translate&text=" + encodeURIComponent(text);
};

// a tile with a Chinese character overlapped by a tile with an A, drawn with the text color
Cheat_Menu.translate_icon = function(parent) {
	var add = function(owner, tag, attributes) {
		var node = document.createElementNS("http://www.w3.org/2000/svg", tag);
		for (var name in attributes) {
			node.setAttribute(name, attributes[name]);
		}
		owner.appendChild(node);
		return node;
	};
	var svg = add(parent, "svg", {viewBox: "0 0 24 24", width: 15, height: 15, fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"});
	add(svg, "path", {d: "M10 17H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3"});
	add(svg, "path", {d: "M5 7h7M8.500 5.500V7M11 7c-1 3-3 5-6 6M6.500 9c1 2 2.500 3 4 4"});
	add(svg, "rect", {x: 11, y: 9, width: 11, height: 13, rx: 2});
	add(svg, "path", {d: "M13.500 19l3-7 3 7M14.700 16.500h3.600"});
};

// shows the translated name over the original, with buttons to copy, translate and rename
Cheat_Menu.name_tools = function(row, original) {
	var label = row.querySelector(".label");
	var key = row.dataset.pin;
	var show = function() {
		var translated = Cheat_Menu.translation(key);
		label.textContent = "";
		Cheat_Menu.element("span", "", translated || original, label);
		if (translated) {
			Cheat_Menu.element("small", "", original, label);
		}
	};
	var tools = Cheat_Menu.element("span", "tools", "");
	row.insertBefore(tools, label.nextSibling);

	var copy = Cheat_Menu.element("button", "", "Copy", tools);
	copy.title = "Copy the original name";
	copy.addEventListener("click", function() {
		Cheat_Menu.copy_text(original);
		SoundManager.playSystemSound(1);
		copy.textContent = "Copied";
		setTimeout(function() { copy.textContent = "Copy"; }, 1500);
	});

	// opening the player's own browser needs the desktop game
	if (typeof require == "function") {
		var translate = Cheat_Menu.element("button", "translate", "", tools);
		translate.title = "Open in Google Translate";
		translate.setAttribute("aria-label", translate.title);
		Cheat_Menu.translate_icon(translate);
		translate.addEventListener("click", function() {
			require("nw.gui").Shell.openExternal(Cheat_Menu.translate_url(original));
		});
	}

	var rename = Cheat_Menu.element("button", "", "\u270e", tools);
	rename.title = "Type your own name, Enter saves";
	rename.addEventListener("click", function() {
		label.textContent = "";
		var input = Cheat_Menu.element("input", "rename", "", label);
		input.type = "text";
		input.value = Cheat_Menu.translation(key);
		input.placeholder = original;
		input.addEventListener("keydown", function(event) {
			if (event.key == "Enter") {
				Cheat_Menu.set_translation(key, input.value);
				SoundManager.playSystemSound(1);
				input.blur();
			}
		});
		// Escape and clicking elsewhere leave without saving
		input.addEventListener("blur", show);
		input.focus();
	});
	show();
};

Cheat_Menu.pin_button = function(parent, key) {
	var button = Cheat_Menu.element("button", "", "", parent);
	var show = function() {
		var is_pinned = Cheat_Menu.is_pinned(key);
		button.className = is_pinned ? "pin pinned" : "pin";
		button.textContent = is_pinned ? "\u2605" : "\u2606";
		button.title = is_pinned ? "Unpin" : "Pin";
	};
	button.addEventListener("click", function() {
		Cheat_Menu.toggle_pin(key);
		SoundManager.playSystemSound(1);
		// elsewhere only the star changes, so the search and scroll position stay
		if (Cheat_Menu.pages[Cheat_Menu.cheat_selected].name == "Pinned") {
			Cheat_Menu.update_menu();
		}
		else {
			show();
		}
	});
	show();
};

// builds each page off screen and moves its pinned rows here
Cheat_Menu.build_pinned = function(body, header) {
	Cheat_Menu.amount_choices(header);
	var groups = [];
	Cheat_Menu.load_pins().forEach(function(key) {
		var group = key.split("|").slice(0, 2).join("|");
		if (groups.indexOf(group) == -1) {
			groups.push(group);
		}
	});
	var selected_actor = Cheat_Menu.cheat_selected_actor;
	groups.forEach(function(group) {
		var parts = group.split("|");
		var page = Cheat_Menu.pages.filter(function(entry) { return entry.name == parts[0]; })[0];
		var actor = parts[1] ? $gameActors._data[Number(parts[1])] : null;
		if (!page || (parts[1] && !actor)) {
			return;
		}
		Cheat_Menu.building = page.name;
		if (actor) {
			Cheat_Menu.cheat_selected_actor = Number(parts[1]);
		}
		var holder = document.createElement("div");
		page.build(holder, document.createElement("div"));
		var rows = Array.prototype.filter.call(holder.querySelectorAll(".row"), function(row) {
			return Cheat_Menu.is_pinned(row.dataset.pin);
		});
		if (rows.length) {
			Cheat_Menu.element("div", "note", actor ? page.name + ": " + actor.name() : page.name, body);
			rows.forEach(function(row) { body.appendChild(row); });
		}
	});
	Cheat_Menu.cheat_selected_actor = selected_actor;
	Cheat_Menu.building = "Pinned";
	if (!body.querySelector(".row")) {
		Cheat_Menu.element("div", "note", "Press \u2606 on any row to pin it here.", body);
	}
};

// labelled line; controls are added to the returned element. id tells rows of a page apart
Cheat_Menu.row = function(parent, label, id) {
	var row = Cheat_Menu.element("div", "row", "", parent);
	var key = [Cheat_Menu.building, Cheat_Menu.building_actor, id === undefined ? label : id].join("|");
	row.dataset.pin = key;
	Cheat_Menu.pin_button(row, key);
	Cheat_Menu.element("span", "label", label, row);
	return Cheat_Menu.element("span", "controls", "", row);
};

// minus, current value, plus
Cheat_Menu.stepper = function(parent, read, change) {
	Cheat_Menu.button(parent, "\u2212", function() { change(-1); }, "step");
	Cheat_Menu.bind(Cheat_Menu.element("span", "value", "", parent), read);
	Cheat_Menu.button(parent, "+", function() { change(1); }, "step");
};

// row of exclusive choices
Cheat_Menu.choices = function(parent, labels, selected, choose) {
	var group = Cheat_Menu.element("div", "choices", "", parent);
	labels.forEach(function(label, index) {
		var button = Cheat_Menu.button(group, label, function() { choose(index); });
		var update = function() { button.className = selected() == index ? "selected" : ""; };
		Cheat_Menu.updaters.push(update);
		update();
	});
	return group;
};

Cheat_Menu.amount_choices = function(parent) {
	var labels = Cheat_Menu.amounts.map(function(amount) {
		return amount >= 1000000 ? amount / 1000000 + "M" : amount >= 1000 ? amount / 1000 + "k" : String(amount);
	});
	Cheat_Menu.choices(parent, labels, function() { return Cheat_Menu.amount_index; }, function(index) { Cheat_Menu.amount_index = index; });
};

Cheat_Menu.amount = function() {
	return Cheat_Menu.amounts[Cheat_Menu.amount_index];
};

Cheat_Menu.matches = function(name, id, query) {
	var needle = query.trim().toLowerCase();
	return !needle || String(id) == needle || name.toLowerCase().indexOf(needle) != -1;
};

// search box plus one row per entry; add_controls fills in the right side of a row
Cheat_Menu.list = function(parent, entries, add_controls) {
	var search = Cheat_Menu.element("input", "search", "", parent);
	search.type = "text";
	search.placeholder = "Search (press F)";
	var rows = entries.map(function(entry) {
		var controls = Cheat_Menu.row(parent, entry.name, entry.id);
		add_controls(controls, entry.id);
		Cheat_Menu.name_tools(controls.parentNode, entry.name);
		return {entry: entry, element: controls.parentNode};
	});
	search.addEventListener("input", function() {
		rows.forEach(function(row) {
			var translated = Cheat_Menu.translation(row.element.dataset.pin);
			row.element.hidden = !Cheat_Menu.matches(row.entry.name + "\n" + translated, row.entry.id, search.value);
		});
	});
};

// text stays text, anything else that reads as a number becomes one
Cheat_Menu.parse_value = function(text, current_value) {
	var is_number = text.trim() != "" && isFinite(Number(text));
	return is_number && typeof current_value != "string" ? Number(text) : text;
};

/////////////////////////////////////////////////
// Pages
/////////////////////////////////////////////////
Cheat_Menu.actors = function() {
	return $gameActors._data.filter(Boolean);
};

Cheat_Menu.selected_actor = function() {
	return $gameActors._data[Cheat_Menu.cheat_selected_actor] || Cheat_Menu.actors()[0];
};

// named database entries with their id
Cheat_Menu.entries = function(data) {
	return data.reduce(function(entries, entry, id) {
		if (entry && entry.name) {
			entries.push({id: id, name: entry.name});
		}
		return entries;
	}, []);
};

// every variable or switch, named or not
Cheat_Menu.numbered_entries = function(names, kind) {
	return names.slice(1).map(function(name, index) {
		return {id: index + 1, name: name || kind + " " + (index + 1)};
	});
};

Cheat_Menu.party_actions = function() {
	var actions = [];
	["HP", "MP", "TP"].forEach(function(stat) {
		var key = stat.toLowerCase();
		[["Alive members", true], ["Everyone", false]].forEach(function(target) {
			actions.push({group: stat + ": " + target[0], label: "0", run: function() { Cheat_Menu["set_party_" + key](0, target[1]); }});
			actions.push({group: stat + ": " + target[0], label: "1", run: function() { Cheat_Menu["set_party_" + key](1, target[1]); }});
			actions.push({group: stat + ": " + target[0], label: "Full", run: function() { Cheat_Menu["recover_party_" + key](target[1]); }});
		});
	});
	return actions;
};

Cheat_Menu.item_page = function(data_name, give, owned) {
	return function(body, header) {
		Cheat_Menu.amount_choices(header);
		var data = window[data_name];
		Cheat_Menu.list(body, Cheat_Menu.entries(data), function(controls, id) {
			Cheat_Menu.stepper(controls, function() { return $gameParty[owned][id] || 0; }, function(direction) {
				give(id, direction * Cheat_Menu.amount());
			});
		});
	};
};

Cheat_Menu.pages = [
	{name: "Pinned", build: function(body, header) { Cheat_Menu.build_pinned(body, header); }},
	{name: "Player", build: function(body, header) {
		Cheat_Menu.amount_choices(header);
		Cheat_Menu.stepper(Cheat_Menu.row(body, "Gold"), function() { return $gameParty._gold; }, function(direction) {
			Cheat_Menu.give_gold(direction * Cheat_Menu.amount());
		});
		Cheat_Menu.toggle(Cheat_Menu.row(body, "No clip", "noclip"), function() { return $gamePlayer._through; }, function() {
			$gamePlayer._through = !$gamePlayer._through;
		});
		Cheat_Menu.actors().forEach(function(actor) {
			Cheat_Menu.toggle(Cheat_Menu.row(body, "God mode: " + Cheat_Menu.actor_name(actor), actor.actorId()), function() { return actor.god_mode; }, function() {
				(actor.god_mode ? Cheat_Menu.god_mode_off : Cheat_Menu.god_mode)(actor);
			});
		});
	}},
	{name: "Speed", build: function(body) {
		Cheat_Menu.stepper(Cheat_Menu.row(body, "Movement speed"), function() { return $gamePlayer._moveSpeed; }, function(direction) {
			Cheat_Menu.change_player_speed(direction * Cheat_Menu.move_amounts[Cheat_Menu.move_amount_index]);
		});
		Cheat_Menu.choices(Cheat_Menu.row(body, "Step"), Cheat_Menu.move_amounts.map(String),
			function() { return Cheat_Menu.move_amount_index; }, function(index) { Cheat_Menu.move_amount_index = index; });
		Cheat_Menu.toggle(Cheat_Menu.row(body, "Lock speed"), function() { return !Cheat_Menu.speed_unlocked; }, function() {
			Cheat_Menu.toggle_lock_player_speed();
		});
	}},
	{name: "Party", build: function(body) {
		var groups = {};
		Cheat_Menu.party_actions().forEach(function(action) {
			groups[action.group] = groups[action.group] || Cheat_Menu.row(body, action.group);
			Cheat_Menu.button(groups[action.group], action.label, action.run);
		});
		Cheat_Menu.button(Cheat_Menu.row(body, "States"), "Clear all", Cheat_Menu.clear_party_states);
	}},
	{name: "Enemies", build: function(body) {
		[["Alive enemies", true], ["All enemies", false]].forEach(function(target) {
			var controls = Cheat_Menu.row(body, target[0] + ": HP");
			[0, 1].forEach(function(hp) {
				Cheat_Menu.button(controls, String(hp), function() { Cheat_Menu.set_enemy_hp(hp, target[1]); });
			});
		});
	}},
	{name: "Items", build: Cheat_Menu.item_page("$dataItems", function(id, amount) { Cheat_Menu.give_item(id, amount); }, "_items")},
	{name: "Weapons", build: Cheat_Menu.item_page("$dataWeapons", function(id, amount) { Cheat_Menu.give_weapon(id, amount); }, "_weapons")},
	{name: "Armors", build: Cheat_Menu.item_page("$dataArmors", function(id, amount) { Cheat_Menu.give_armor(id, amount); }, "_armors")},
	{name: "Stats", build: function(body, header) {
		Cheat_Menu.amount_choices(header);
		var actor = Cheat_Menu.selected_actor();
		if (!actor) {
			return;
		}
		Cheat_Menu.building_actor = actor.actorId();
		var actors = Cheat_Menu.actors();
		Cheat_Menu.choices(body, actors.map(Cheat_Menu.actor_name),
			function() { return actors.indexOf(actor); },
			function(index) {
				Cheat_Menu.cheat_selected_actor = actors[index].actorId();
				Cheat_Menu.update_menu();
			});
		Cheat_Menu.stepper(Cheat_Menu.row(body, "EXP"), function() { return actor.currentExp(); }, function(direction) {
			Cheat_Menu.give_exp(actor, direction * Cheat_Menu.amount());
		});
		$dataSystem.terms.params.slice(0, actor._paramPlus.length).forEach(function(name, stat) {
			Cheat_Menu.stepper(Cheat_Menu.row(body, Cheat_Menu.shown_name("Params||" + stat, name, name) + " bonus"), function() { return actor._paramPlus[stat]; }, function(direction) {
				Cheat_Menu.give_stat(actor, stat, direction * Cheat_Menu.amount());
			});
		});
		var states = Cheat_Menu.row(body, "Active states");
		Cheat_Menu.bind(Cheat_Menu.element("span", "value", "", states), function() { return actor._states.length; });
		Cheat_Menu.button(states, "Clear", function() { Cheat_Menu.clear_actor_states(actor); });
		[["Name", "name", "setName", "Actors"], ["Nickname", "nickname", "setNickname", "Nicknames"], ["Profile", "profile", "setProfile", "Profiles"]].forEach(function(field) {
			var controls = Cheat_Menu.row(body, field[0]);
			Cheat_Menu.text_box(controls, function() { return actor[field[1]](); }, function(text) { actor[field[2]](text); });
			// the box holds the game's own value, so the translation goes under the label
			var current = actor[field[1]]();
			var shown = Cheat_Menu.shown_name(field[3] + "||" + actor.actorId(), current, $dataActors[actor.actorId()][field[1]]);
			if (shown != current) {
				Cheat_Menu.element("small", "", shown, controls.parentNode.querySelector(".label"));
			}
		});
	}},
	{name: "Variables", build: function(body, header) {
		Cheat_Menu.amount_choices(header);
		Cheat_Menu.list(body, Cheat_Menu.numbered_entries($dataSystem.variables, "Variable"), function(controls, id) {
			Cheat_Menu.button(controls, "\u2212", function() { Cheat_Menu.set_variable(id, -Cheat_Menu.amount()); }, "step");
			Cheat_Menu.text_box(controls, function() { return $gameVariables.value(id); }, function(text) {
				$gameVariables.setValue(id, Cheat_Menu.parse_value(text, $gameVariables.value(id)));
			});
			Cheat_Menu.button(controls, "+", function() { Cheat_Menu.set_variable(id, Cheat_Menu.amount()); }, "step");
		});
	}},
	{name: "Switches", build: function(body) {
		Cheat_Menu.list(body, Cheat_Menu.numbered_entries($dataSystem.switches, "Switch"), function(controls, id) {
			Cheat_Menu.toggle(controls, function() { return $gameSwitches.value(id); }, function() { Cheat_Menu.toggle_switch(id); });
		});
	}},
	{name: "Teleport", build: function(body) {
		var map_name = function(id) { return $dataMapInfos[id] ? $dataMapInfos[id].name : "None"; };
		Cheat_Menu.bind(Cheat_Menu.element("div", "note", "", body), function() {
			return "You are on " + map_name($gameMap.mapId()) + " at " + $gamePlayer.x + ", " + $gamePlayer.y;
		});
		Cheat_Menu.saved_positions.forEach(function(position, slot) {
			var controls = Cheat_Menu.row(body, "Slot " + (slot + 1));
			Cheat_Menu.bind(Cheat_Menu.element("span", "value", "", controls), function() {
				var saved = Cheat_Menu.saved_positions[slot];
				return saved.m == -1 ? "Empty" : map_name(saved.m) + " " + saved.x + ", " + saved.y;
			});
			Cheat_Menu.button(controls, "Save", function() { Cheat_Menu.save_position(slot); });
			Cheat_Menu.button(controls, "Go", function() { Cheat_Menu.recall_position(slot); });
		});
		["x", "y"].forEach(function(axis) {
			Cheat_Menu.text_box(Cheat_Menu.row(body, "Target " + axis.toUpperCase()), function() { return Cheat_Menu.teleport_location[axis]; }, function(text) {
				Cheat_Menu.teleport_location[axis] = Math.max(0, parseInt(text, 10) || 0);
			});
		});
		Cheat_Menu.list(body, Cheat_Menu.entries($dataMapInfos), function(controls, id) {
			Cheat_Menu.button(controls, "Teleport", function() {
				Cheat_Menu.teleport(id, Cheat_Menu.teleport_location.x, Cheat_Menu.teleport_location.y);
			});
		});
	}},
	{name: "Notes", build: function(body, header) { Cheat_Menu.build_notes(body, header); }},
	{name: "Translations", build: function(body) { Cheat_Menu.build_translations(body); }},
];

Cheat_Menu.save_position = function(slot) {
	Cheat_Menu.saved_positions[slot] = {m: $gameMap.mapId(), x: $gamePlayer.x, y: $gamePlayer.y};
};

Cheat_Menu.recall_position = function(slot) {
	var saved = Cheat_Menu.saved_positions[slot];
	if (saved.m != -1) {
		Cheat_Menu.teleport(saved.m, saved.x, saved.y);
	}
};

/////////////////////////////////////////////////
// Notes
/////////////////////////////////////////////////
// notes.txt sits beside the game; MV keeps its page one level down, in www
Cheat_Menu.notes_path = function(path, page_file) {
	var folder = path.dirname(page_file);
	if (path.basename(folder) == "www") {
		folder = path.dirname(folder);
	}
	return path.join(folder, "notes.txt");
};

// splits markdown into blocks: headings, lists, quotes, rules, code fences and paragraphs
Cheat_Menu.markdown_blocks = function(text) {
	var blocks = [];
	var paragraph = null;
	var code = null;
	text.split(/\r?\n/).forEach(function(line) {
		if (/^\s*```/.test(line)) {
			if (code) {
				blocks.push({tag: "pre", text: code.join("\n")});
			}
			code = code ? null : [];
			paragraph = null;
			return;
		}
		if (code) {
			code.push(line);
			return;
		}
		var match;
		var block = null;
		if ((match = line.match(/^(#{1,3})\s+(.*)$/))) {
			block = {tag: "h" + match[1].length, text: match[2]};
		}
		else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
			block = {tag: "hr", text: ""};
		}
		else if ((match = line.match(/^\s*[-*+]\s+(.*)$/))) {
			block = {tag: "li", list: "ul", text: match[1].replace(/^\[ \]\s*/, "\u2610 ").replace(/^\[[xX]\]\s*/, "\u2611 ")};
		}
		else if ((match = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
			block = {tag: "li", list: "ol", text: match[1]};
		}
		else if ((match = line.match(/^>\s?(.*)$/))) {
			block = {tag: "blockquote", text: match[1]};
		}
		if (block) {
			blocks.push(block);
			paragraph = null;
		}
		else if (!line.trim()) {
			paragraph = null;
		}
		else if (paragraph) {
			paragraph.text += "\n" + line;
		}
		else {
			paragraph = {tag: "p", text: line};
			blocks.push(paragraph);
		}
	});
	if (code) {
		blocks.push({tag: "pre", text: code.join("\n")});
	}
	return blocks;
};

// bold, italic and inline code; everything else is plain text
Cheat_Menu.markdown_inline = function(text) {
	return text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/).filter(Boolean).map(function(part) {
		if (/^`.+`$/.test(part)) {
			return {tag: "code", text: part.slice(1, -1)};
		}
		if (/^\*\*.+\*\*$/.test(part)) {
			return {tag: "strong", text: part.slice(2, -2)};
		}
		if (/^\*.+\*$/.test(part)) {
			return {tag: "em", text: part.slice(1, -1)};
		}
		return {tag: "", text: part};
	});
};

// built element by element, so nothing in a note is ever read as HTML
Cheat_Menu.render_markdown = function(parent, text) {
	parent.textContent = "";
	var list = null;
	Cheat_Menu.markdown_blocks(text).forEach(function(block) {
		if (!block.list) {
			list = null;
		}
		else if (!list || list.tagName.toLowerCase() != block.list) {
			list = Cheat_Menu.element(block.list, "", "", parent);
		}
		var element = Cheat_Menu.element(block.tag, "", "", list || parent);
		var parts = block.tag == "pre" ? [{tag: "", text: block.text}] : Cheat_Menu.markdown_inline(block.text);
		parts.forEach(function(part) {
			if (part.tag) {
				Cheat_Menu.element(part.tag, "", part.text, element);
			}
			else {
				element.appendChild(document.createTextNode(part.text));
			}
		});
	});
};

Cheat_Menu.notes_preview = false;

Cheat_Menu.build_notes = function(body, header) {
	if (typeof require != "function") {
		Cheat_Menu.element("div", "note", "Notes need the desktop version of the game.", body);
		return;
	}
	var fs = require("fs");
	var file = Cheat_Menu.notes_path(require("path"), process.mainModule.filename);
	var text = "";
	try {
		text = fs.readFileSync(file, "utf8");
	}
	catch (error) {
		if (error.code != "ENOENT") {
			// without the old text, saving would overwrite it
			Cheat_Menu.element("div", "note", "Could not read " + file + ": " + error.message, body);
			return;
		}
	}

	Cheat_Menu.choices(header, ["Edit", "Preview"],
		function() { return Cheat_Menu.notes_preview ? 1 : 0; },
		function(index) {
			Cheat_Menu.notes_preview = index == 1;
			Cheat_Menu.update_menu();
		});
	if (Cheat_Menu.notes_preview) {
		Cheat_Menu.render_markdown(Cheat_Menu.element("div", "markdown", "", body), text);
		return;
	}
	var area = Cheat_Menu.element("textarea", "", "", body);
	area.value = text;
	area.placeholder = "Your notes. Markdown works.";
	var status = Cheat_Menu.element("div", "note", "Saved to " + file, body);
	area.addEventListener("input", function() {
		try {
			fs.writeFileSync(file, area.value, "utf8");
			status.textContent = "Saved to " + file;
		}
		catch (error) {
			status.textContent = "Could not save your notes: " + error.message;
		}
	});
};

/////////////////////////////////////////////////
// Window
/////////////////////////////////////////////////
// screen corners (and center) the menu can be moved to
Cheat_Menu.position_classes = ["center", "top_left", "top_right", "bottom_right", "bottom_left"];

Cheat_Menu.position_menu = function() {
	Cheat_Menu.overlay.className = Cheat_Menu.position_classes[Cheat_Menu.position];
};

// rebuild the whole window, needed only when the page or actor changes
Cheat_Menu.update_menu = function() {
	var page = Cheat_Menu.pages[Cheat_Menu.cheat_selected] || Cheat_Menu.pages[0];
	Cheat_Menu.updaters = [];
	var section = Cheat_Menu.overlay.querySelector("section");
	// unpinning rebuilds the Pinned page, which should not jump to the top
	var scroll_top = section && Cheat_Menu.shown_page === page ? section.scrollTop : 0;
	Cheat_Menu.shown_page = page;
	Cheat_Menu.overlay.textContent = "";

	var nav = Cheat_Menu.element("nav", "", "", Cheat_Menu.overlay);
	Cheat_Menu.pages.forEach(function(entry, index) {
		Cheat_Menu.button(nav, entry.name, function() { Cheat_Menu.open_page(index); }, entry === page ? "selected" : "");
	});
	var main = Cheat_Menu.element("main", "", "", Cheat_Menu.overlay);
	var header = Cheat_Menu.element("header", "", "", main);
	Cheat_Menu.element("h1", "", page.name, header);
	var body = Cheat_Menu.element("section", "", "", main);
	Cheat_Menu.building = page.name;
	Cheat_Menu.building_actor = "";
	page.build(body, header);
	Cheat_Menu.position_menu();
	body.scrollTop = scroll_top;
};

Cheat_Menu.open_page = function(index) {
	Cheat_Menu.cheat_selected = (index + Cheat_Menu.pages.length) % Cheat_Menu.pages.length;
	Cheat_Menu.update_menu();
};

Cheat_Menu.open = function() {
	Cheat_Menu.cheat_menu_open = true;
	document.body.appendChild(Cheat_Menu.overlay);
	Cheat_Menu.update_menu();
};

Cheat_Menu.close = function() {
	Cheat_Menu.cheat_menu_open = false;
	Cheat_Menu.overlay.remove();
};

// keep clicks, scrolling and typing inside the menu away from the game
["mousedown", "wheel", "touchstart", "keydown", "keyup"].forEach(function(type) {
	Cheat_Menu.overlay.addEventListener(type, function(event) {
		var is_typing = /^(INPUT|TEXTAREA)$/.test(event.target.tagName);
		if (type == "keydown" || type == "keyup") {
			if (is_typing || event.key == "Enter" || event.key == " " || event.key == "Tab") {
				event.stopPropagation();
			}
			if (is_typing && type == "keydown" && event.key == "Escape") {
				event.target.blur();
			}
			return;
		}
		event.stopPropagation();
		// clicked buttons must not keep focus, or the game's confirm key would press them again
		if (type == "mousedown" && !is_typing) {
			event.preventDefault();
		}
	});
});

/////////////////////////////////////////////////
// Keys
/////////////////////////////////////////////////
// set values for this game from the save, once per load or new game
Cheat_Menu.load_values = function() {
	Cheat_Menu.actors().forEach(function(actor) {
		actor.god_mode = false;
		clearInterval(actor.god_mode_interval);
	});
	Cheat_Menu.reset_values();
	for (var name in $gameSystem.Cheat_Menu) {
		Cheat_Menu[name] = $gameSystem.Cheat_Menu[name];
	}
	if (!Cheat_Menu.speed_unlocked) {
		Cheat_Menu.initialize_speed_lock();
	}
	Cheat_Menu.initialized = true;
};

// what each key does while the menu is open
Cheat_Menu.shortcuts = {
	"2": function() { Cheat_Menu.open_page(Cheat_Menu.cheat_selected - 1); },
	"3": function() { Cheat_Menu.open_page(Cheat_Menu.cheat_selected + 1); },
	"`": function() {
		Cheat_Menu.position = (Cheat_Menu.position + 1) % Cheat_Menu.position_classes.length;
		Cheat_Menu.position_menu();
	},
	"f": function() {
		var search = Cheat_Menu.overlay.querySelector(".search");
		if (search) {
			search.focus();
		}
	},
	"Escape": function() { Cheat_Menu.close(); },
};

window.addEventListener("keydown", function(event) {
	if (event.ctrlKey || event.altKey) {
		return;
	}
	if (event.keyCode === 119 && $gameTemp && !$gameTemp.isPlaytest()) {
		// F8 opens the developer tools
		event.stopPropagation();
		event.preventDefault();
		require('nw.gui').Window.get().showDevTools();
	}
	else if (!event.shiftKey && event.keyCode === 120 && $gameTemp && !$gameTemp.isPlaytest()) {
		// F9: pretend to be a playtest for a moment so the switch and variable debugger opens
		$gameTemp._isPlaytest = true;
		setTimeout(function() {
			$gameTemp._isPlaytest = false;
		}, 100);
	}
	else if (Cheat_Menu.overlay_openable && !event.shiftKey) {
		if (event.key == "1") {
			if (!Cheat_Menu.initialized) {
				Cheat_Menu.load_values();
			}
			(Cheat_Menu.cheat_menu_open ? Cheat_Menu.close : Cheat_Menu.open)();
			SoundManager.playSystemSound(Cheat_Menu.cheat_menu_open ? 1 : 2);
		}
		else if (Cheat_Menu.cheat_menu_open && Cheat_Menu.shortcuts[event.key]) {
			event.preventDefault();
			event.stopPropagation();
			Cheat_Menu.shortcuts[event.key]();
		}
	}
});

/////////////////////////////////////////////////
// Load Hook
/////////////////////////////////////////////////

// close the menu and set for initialization on first open
//	timer to provide periodic updates if the menu is open
Cheat_Menu.initialize = function() {
	Cheat_Menu.overlay_openable = true;
	Cheat_Menu.initialized = false;
	Cheat_Menu.speed_initialized = false;
	Cheat_Menu.close();

	clearInterval(Cheat_Menu.menu_update_timer);
	Cheat_Menu.menu_update_timer = setInterval(function() {
		if (Cheat_Menu.cheat_menu_open) {
			Cheat_Menu.refresh();
		}
	}, 1000);
};

// add hook for loading a game
DataManager.default_loadGame = DataManager.loadGame;
DataManager.loadGame = function(savefileId) {
	Cheat_Menu.initialize();

	return DataManager.default_loadGame(savefileId);
};

// add hook for new game
DataManager.default_setupNewGame = DataManager.setupNewGame;
DataManager.setupNewGame = function() {
	Cheat_Menu.initialize();

	DataManager.default_setupNewGame();
};

// add hook for saving values (just added into $gameSystem to be saved)
DataManager.default_saveGame = DataManager.saveGame;
DataManager.saveGame = function(savefileId) {
	// save values that are in intial values
	$gameSystem.Cheat_Menu = {};
	for (var name in Cheat_Menu.initial_values) {
		$gameSystem.Cheat_Menu[name] = Cheat_Menu[name];
	}

	return DataManager.default_saveGame(savefileId);
};
