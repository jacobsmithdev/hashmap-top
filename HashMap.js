import LinkedList from './LinkedList.js';

class Pair {
    constructor(key, value = null) {
        this.key = key;
        this.value = value;
    }
}

export default class HashMap {
    #pairs;

    constructor(capacity = 16, loadFactor = 0.75) {
        this.#pairs = 0;
        this.loadFactor = loadFactor;

        this.buckets = new Array(capacity)
            // Array must have actual items & not 'empty slots' for map to work
            .fill(null)
            .map(() => new LinkedList());
    }

    get capacity() {
        return this.buckets.length;
    }

    hash(key) {
        let hashCode = 0;

        const primeNumber = 31;
        for (let i = 0; i < key.length; i++) {
            hashCode = primeNumber * hashCode + key.charCodeAt(i);

            // Apply modulo operator on each iteration to avoid collisions for long keys, as per lesson instructions:
            // https://www.theodinproject.com/lessons/javascript-hashmap#:~:text=apply%20the%20modulo%20%25%20operator%20on%20each%20iteration
            hashCode = hashCode % this.buckets.length;
        }

        // Ensure we return a hash within the range of the buckets array using modulo
        return hashCode % this.buckets.length;
    }

    set(key, value) {
        const hash = this.hash(key);
        const linkedList = this.buckets[hash];

        const existingPair = linkedList.search((value) => value.key === key);

        // If a key-value pair already exists, just overwrite the old value
        if (existingPair) {
            existingPair.value = value;
        } else {
            linkedList.prepend(new Pair(key, value));
        }

        this.#pairs++;

        const product = this.capacity * this.loadFactor;
        const pairs = this.length();
        if (pairs > product) this.#grow();
    }

    get(key) {
        const hash = this.hash(key);
        const list = this.buckets[hash];

        const node = list.search((item) => item.key === key);
        if (!node) return null;

        return node.value;
    }

    has(key) {
        const hash = this.hash(key);
        const list = this.buckets[hash];

        let current = list.head;
        while (current !== null) {
            if (current.value.key === key) return true;
            current = current.next;
        }
        return false;
    }

    length() {
        return this.#pairs;
    }

    clear() {
        this.buckets = this.buckets.map(() => new LinkedList());
        this.#pairs = 0;
    }

    keys() {
        const keys = [];

        this.buckets.forEach((list) => {
            let current = list.head;
            while (current !== null) {
                keys.push(current.value.key);
                current = current.next;
            }
        });

        return keys;
    }

    values() {
        const values = [];

        this.buckets.forEach((list) => {
            let current = list.head;
            while (current !== null) {
                values.push(current.value.value);
                current = current.next;
            }
        });

        return values;
    }

    entries() {
        const entries = [];

        this.buckets.forEach((list) => {
            let current = list.head;
            while (current !== null) {
                entries.push(current.value);
                current = current.next;
            }
        });

        return entries;
    }

    remove(key) {
        const hash = this.hash(key);
        const list = this.buckets[hash];

        const nodeValue = list.search((item) => (item.key = key));
        if (!nodeValue) return null;

        const nodeIndex = list.find(nodeValue);
        if (nodeIndex < 0) return null;

        list.removeAt(nodeIndex);
        this.#pairs--;
    }

    #grow() {
        const oldBuckets = this.buckets;
        this.buckets = new Array(this.capacity * 2)
            // Array must have actual items & not 'empty slots' for map to work
            .fill(null)
            .map(() => new LinkedList());

        oldBuckets.forEach((list) => {
            let current = list.head;
            if (current === null) return;

            while (current !== null) {
                const pair = current.value;
                const hash = this.hash(pair.key);

                this.buckets[hash].prepend(pair);
                current = current.next;
            }
        });
    }
}
