export function attachSocket(io){
  io.on('connection',(socket)=>{
    socket.on('join',({userId,role})=>{
      if(!userId||!role) return;
      socket.join(`user:${userId}`);
      socket.join(`role:${role}`);
      socket.join(`${role}:${userId}`);
    });
  });
}
export function emitScoped(io, rooms, event, payload){
  [...new Set((rooms||[]).filter(Boolean))].forEach(r=>io.to(r).emit(event,payload));
}
