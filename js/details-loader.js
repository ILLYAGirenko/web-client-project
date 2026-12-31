export async function loadDetails(service, id) {
    const [breed, tips] = await Promise.allSettled([service.getItem(id), service.getOwnerTips(id)]);
    if (breed.status === "rejected")
        throw breed.reason;
    const item = breed.value;
    const group = await service.getByCategory(item.category);
    return {
        item,
        tips: tips.status === "fulfilled" ? tips.value : null,
        similar: group.filter(other => other.id !== item.id).slice(0, 3),
    };
}
//# sourceMappingURL=details-loader.js.map