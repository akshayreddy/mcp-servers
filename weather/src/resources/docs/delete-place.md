# How to delete a place

Use this for places that were added by mistake, are duplicates, or no longer exist.

1. **Find the entry** in `src/resources/places.json`, so you know its name, state and country.
2. **Create a branch** for your change.
3. **Run the script** from the `weather` folder.

   Interactive (it shows what it will delete and asks you to confirm):

   ```
   npm run delete-place
   ```

   Or with flags. `--yes` skips the confirmation, and it is required when there is no terminal:

   ```
   npm run delete-place -- --name "Panathur" --state "Karnataka" --country "India" --yes
   ```

   `--state` and `--country` are only needed if the name exists in more than one place.

4. **Check the result.** Open the diff of `src/resources/places.json` and confirm that only that entry was removed.
5. **Validate** the whole file:

   ```
   npm run validate-places
   ```

6. **Commit** only `src/resources/places.json` and open a pull request. Say why the place should be removed.

## Good to know

- Deleting a place does not break the weather tool. Searches for that name will fall back to the online lookup, and then ask for coordinates if that also fails.
- If you only want to rename a place or fix its coordinates, use `npm run update-place` instead.
