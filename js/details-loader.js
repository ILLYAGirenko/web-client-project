export async function loadDetails(service, id, onItem) {
    const tipsRequest = service.getOwnerTips(id).catch(() => null);
    const item = await service.getItem(id);
    onItem?.(item);
    const [group, tips] = await Promise.all([service.getByCategory(item.category), tipsRequest]);
    return {
        item,
        tips,
        similar: group.filter(other => other.id !== item.id).slice(0, 3),
    };
}
//# sourceMappingURL=details-loader.js.map