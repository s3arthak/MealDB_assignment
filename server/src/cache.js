class Node{
    constructor(key, value, expiresAt){
          this.key= key;
          this.value= value;
          this.expiresAt= expiresAt;
          this.prev= null;
          this.next= null;
    }
}

class LRUCache{
     constructor(maxSize=100, ttlMs=5* 60 *1000){
           if(maxSize<=0) throw new Error("maxSize should be greater than 0");
           this.maxSize= maxSize;
           this.ttlMs= ttlMs;
           this.map= new Map();
           this.head= null; //most recent
           this.tail= null;
           this.size=0;
     }

     _addToHead(node){
         node.prev= null;
         node.next= this.head;
         if(this.head) {
            this.head.prev= node;
         }
         this.head= node;
         if(!this.tail) {
            this.tail= node;
         }
         this.size+=1;
     }
     _removeNode(node){
        const prev= node.prev;
        const next= node.next;
        if(prev) {
           prev.next= next;
        } else {
           this.head= next; // 1st node remove
        }
        if(next){
              next.prev= prev;
        }else this.tail= prev;

        node.prev= node.next= null;
        this.size-=1;
}
// move existing 
  _moveToHead(node){
      if(this.head=== node) return;
      this._removeNode(node);
      this._addToHead(node);
  }
    _removeTail(){
        if(!this.tail) return;
        const oldTail= this.tail;
        this._removeNode(oldTail);
        return oldTail.key;
    }
    
    _isExpired(node){
         return typeof node.expiresAt === 'number' && node.expiresAt < Date.now();
    }
    get(key){
          const node= this.map.get(key);
          if(!node) return null;

          if(this._isExpired(node)){
              this.map.delete(key);
              this._removeNode(node);
              return null;
          }
          this._moveToHead(node);
          return node.value;
    }
    set(key, value){
        const now= Date.now();
        const expiresAt= this.ttlMs ? now + this.ttlMs : Infinity;

        const existing= this.map.get(key);
        if(existing){
               existing.value= value;
               existing.expiresAt= expiresAt;
               this._moveToHead(existing);
               return;
        }

        // new node insertion
        const node= new Node(key, value, expiresAt);
        this.map.set(key, node);
        this._addToHead(node);

        if(this.size > this.maxSize){
              const oldestKey= this._removeTail();
              if(oldestKey != null){
                   return this.map.delete(oldestKey);
              }
          }
      }

        delete(key){
              const node= this.map.get(key);
              if(!node) return false;
              this.map.delete(key);
              this._removeNode(node);
              return true;
        }

        clear() {
            this.map.clear();
            this.head = null;
            this.tail = null;
            this.size = 0;
         }
          keys() {
            const arr = [];
            let cur = this.head;
            while (cur) {
            arr.push(cur.key);
            cur = cur.next;
            }
            return arr;
        }
    }

module.exports = LRUCache;