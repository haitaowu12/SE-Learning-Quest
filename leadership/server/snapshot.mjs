export function packRoom(room) {
  const { touched, order, people, firstMoves, discussion, ...data } = room;
  return {
    ...data,
    people: people.map((p) => ({ ...p, requests: [...p.requests] })),
    order: order?.map((p) => p.id),
    firstMoves: firstMoves && [...firstMoves],
    discussion: discussion && { ...discussion, responded: [...discussion.responded] },
  };
}

export function unpackRoom(data) {
  const people = data.people.map((p) => ({ ...p, requests: new Set(p.requests) }));
  const byId = new Map(people.map((p) => [p.id, p]));
  return {
    ...data,
    people,
    order: data.order?.map((id) => byId.get(id)),
    firstMoves: data.firstMoves && new Set(data.firstMoves),
    discussion: data.discussion && { ...data.discussion, responded: new Set(data.discussion.responded) },
  };
}
