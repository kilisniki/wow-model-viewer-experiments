import {getCharacterOptions} from "./character_modeling.js"


// eslint-disable-next-line no-undef
class WowModelViewer extends ZamModelViewer {
    /**
     * Returns the list of animation names
     * @returns {Array.<string>}
     */
    getListAnimations() {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.k || !actor.c.k.x) {
            return []
        }
        return [...new Set(actor.c.k.x.map(e => e.l))]
    }

    /**
     * Change character distance
     * @param {number} val
     */
    setDistance(val) {
        this.renderer.distance = val
    }

    /**
     * Change the animation
     * @param {string} val
     */
    setAnimation(val) {
        this.renderer.actors[0].setAnimation(val)
    }

    /**
     * Play / Pause the animation
     * @param {boolean} val
     */
    setAnimPaused(val) {
        this.renderer.actors[0].setAnimPaused(val)
    }

    /**
     * Set azimuth value this value is the angle to the azimuth based on PI
     * @param {number} val
     */
    setAzimuth(val) {
        this.renderer.azimuth = val
    }

    /**
     * Set zenith value this value is the angle to the azimuth based on PI
     * @param {number} val
     */
    setZenith(val) {
        this.renderer.zenith = val
    }

    /**
     * Returns azimuth value this value is the angle to the azimuth based on PI
     * @return {number}
     */
    getAzimuth() {
        return this.renderer.azimuth
    }

    /**
     * Returns zenith value this value is the angle to the azimuth based on PI
     * @return {number}
     */
    getZenith() {
        return this.renderer.zenith
    }

    /**
     * Получить длительность анимации по имени (в миллисекундах)
     * @param {string} animationName - название анимации
     * @param {number} [variation=0] - вариация анимации (по умолчанию 0)
     * @return {number} длительность в миллисекундах, или 0 если анимация не найдена
     */
    getAnimationDuration(animationName, variation = 0) {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.k || !actor.c.k.x) {
            return 0
        }

        // Ищем анимацию по имени и вариации
        const anim = actor.c.k.x.find(a => a.l === animationName && a.a === variation)
        return anim ? anim.i : 0
    }

    /**
     * Получить длительность текущей проигрываемой анимации (в миллисекундах)
     * @return {number} длительность в миллисекундах, или 0 если анимация не активна
     */
    getCurrentAnimationDuration() {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.m || !actor.c.m.c || !actor.c.m.c.c) {
            return 0
        }

        // Возвращаем длительность текущей анимации
        return actor.c.m.c.c.i || 0
    }

    /**
     * Получить текущее время анимации (в миллисекундах)
     * @return {number} текущее время воспроизведения в миллисекундах
     */
    getCurrentAnimationTime() {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.m || !actor.c.m.c) {
            return 0
        }

        // Возвращаем текущее время анимации
        return actor.c.m.c.a || 0
    }

    /**
     * Получить список всех анимаций с их длительностями
     * @return {Array<{name: string, duration: number, variation: number, id: number}>}
     */
    getAllAnimationDurations() {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.k || !actor.c.k.x) {
            return []
        }

        // Возвращаем массив объектов с информацией о каждой анимации
        return actor.c.k.x.map(anim => ({
            name: anim.l,           // название анимации
            duration: anim.i,       // длительность в миллисекундах
            variation: anim.a,      // вариация анимации
            id: anim.m              // ID анимации
        }))
    }

    /**
     * Получить информацию о текущей анимации
     * @return {{name: string, duration: number, currentTime: number, progress: number} | null}
     */
    getCurrentAnimationInfo() {
        const actor = this.renderer.actors[0]
        if (!actor || !actor.c || !actor.c.m || !actor.c.m.c) {
            return null
        }

        const duration = this.getCurrentAnimationDuration()
        const currentTime = this.getCurrentAnimationTime()
        const currentAnim = actor.c.m.c.c

        return {
            name: currentAnim ? currentAnim.l : '',     // название текущей анимации
            duration: duration,                          // длительность в миллисекундах
            currentTime: currentTime,                    // текущее время в миллисекундах
            progress: duration > 0 ? (currentTime / duration) : 0  // прогресс от 0 до 1
        }
    }

    /**
     * This methode is based on `updateViewer` from Paperdoll.js (https://wow.zamimg.com/js/Paperdoll.js?3ee7ec5121)
     *
     * @param slot {number}: Item slot number
     * @param displayId {number}: Item display id
     * @param enchant {number}: Enchant (experimental not tested)
     */
    updateItemViewer(slot, displayId, enchant) {
        const s = window.WH.Wow.Item
        if (slot === s.INVENTORY_TYPE_SHOULDERS) {
            // this.method(`setShouldersOverride`, [this.getShouldersOverrideData()]);
        }
        const a = (slot === s.INVENTORY_TYPE_ROBE) ? s.INVENTORY_TYPE_CHEST : slot

        window.WH.debug(`Clearing model viewer slot:`, a.toString())
        this.method(`clearSlots`, slot.toString())
        if (displayId) {
            window.WH.debug(`Attaching to model viewer slot:`, slot.toString(), `Display ID:`, displayId, `Enchant Visual:`, enchant)
            this.method(`setItems`, [[{
                slot: slot,
                display: displayId,
                visual: enchant || 0
            }]])
        }
    }

    setNewAppearance(options) {
        if(!this.currentCharacterOptions) {
            throw Error(`Character options are not set`)
        }
        const characterOptions = getCharacterOptions(options, this.currentCharacterOptions)
        const race = this.characterRace
        const gender = this.characterGender
        this.method(`setAppearance`, {race: race, gender: gender, options: characterOptions})
    }
}

// Instance variables
WowModelViewer.prototype._currentCharacterOptions = 0
WowModelViewer.prototype._characterGender = null
WowModelViewer.prototype._characterRace = null

// Getter and Setter for currentCharacterOptions
Object.defineProperty(WowModelViewer.prototype, `currentCharacterOptions`, {
    get: function() {
        return this._currentCharacterOptions
    },
    set: function(value) {
        this._currentCharacterOptions = value
    }
})

// Getter and Setter for characterGender
Object.defineProperty(WowModelViewer.prototype, `characterGender`, {
    get: function() {
        return this._characterGender
    },
    set: function(value) {
        this._characterGender = value
    }
})

// Getter and Setter for characterRace
Object.defineProperty(WowModelViewer.prototype, `characterRace`, {
    get: function() {
        return this._characterRace
    },
    set: function(value) {
        this._characterRace = value
    }
})


export {
    WowModelViewer,
}
